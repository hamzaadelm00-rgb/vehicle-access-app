import "server-only";
import { fileTypeFromBuffer } from "file-type";
import { FileCategory } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function sanitizeFilename(name: string): string {
  const base = name.replace(/[/\\]/g, "_").replace(/[^\w.\- ()]/g, "_").trim();
  return base.slice(0, 180) || "document";
}

export async function saveValidatedUpload(file: File, category: FileCategory) {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length === 0) {
    throw new Error("Uploaded file is empty.");
  }

  const maxSize = category === FileCategory.CONSOLIDATED_PDF ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (buffer.length > maxSize) {
    const mb = Math.round(maxSize / (1024 * 1024));
    throw new Error(`File exceeds the ${mb} MB limit.`);
  }

  const detected = await fileTypeFromBuffer(buffer);
  if (!detected) {
    throw new Error("Could not verify file format. Please upload a valid PDF or image file.");
  }

  if (category === FileCategory.CONSOLIDATED_PDF) {
    if (detected.mime !== "application/pdf") {
      throw new Error("Consolidated documents file must be a valid PDF.");
    }
  } else if (!ALLOWED_IMAGE_MIMES.has(detected.mime)) {
    throw new Error("Vehicle photo must be a JPG, PNG, or WebP image.");
  }

  const safeName = sanitizeFilename(file.name);

  const saved = await prisma.uploadedFile.create({
    data: {
      originalName: safeName,
      mimeType: detected.mime,
      sizeBytes: buffer.length,
      category,
      data: buffer,
    },
    select: {
      id: true,
      originalName: true,
      mimeType: true,
      sizeBytes: true,
      category: true,
    },
  });

  return saved;
}
