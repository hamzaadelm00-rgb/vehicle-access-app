import { NextResponse } from "next/server";
import { z } from "zod";
import { ApplicationStatus } from "@/generated/prisma/client";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeNonGrata } from "@/lib/serializers";
import { normalizeSearchToken } from "@/lib/types";

const nonGrataSchema = z.object({
  plateLettersAr: z.string().trim().optional().default(""),
  plateLettersEn: z.string().trim().optional().default(""),
  plateNumbers: z.string().trim().optional().default(""),
  govIdNumber: z.string().trim().optional().default(""),
  fullName: z.string().trim().optional().default(""),
  organization: z.string().trim().optional().default(""),
  reason: z.string().trim().min(1, "Ban reason is required."),
});

export async function GET() {
  const auth = await requireApiAuth(["ADMINISTRATOR", "GATE_SECURITY"]);
  if (auth.errorResponse) return auth.errorResponse;

  const entries = await prisma.nonGrataEntry.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ entries: entries.map(serializeNonGrata) });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;
  const { user } = auth;

  const body = await request.json().catch(() => null);
  const parsed = nonGrataSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid Non Grata entry." },
      { status: 400 }
    );
  }

  const plateLettersAr = parsed.data.plateLettersAr.trim();
  const plateLettersEn = parsed.data.plateLettersEn.toUpperCase().trim();
  const plateNumbers = parsed.data.plateNumbers.replace(/[^0-9]/g, "").trim();
  const govIdNumber = parsed.data.govIdNumber.trim();

  if (!plateNumbers && !govIdNumber) {
    return NextResponse.json(
      { error: "Provide at least a Plate Number or Gov ID Number." },
      { status: 400 }
    );
  }

  const plateNormalizedEn = normalizeSearchToken(`${plateLettersEn}${plateNumbers}`);
  const plateNormalizedAr = normalizeSearchToken(`${plateLettersAr}${plateNumbers}`);
  const dateFlagged = new Date().toISOString().split("T")[0];

  const created = await prisma.$transaction(async (tx) => {
    const existingCodes = await tx.nonGrataEntry.findMany({ select: { code: true } });
    const maxNum = existingCodes.reduce((max, row) => {
      const m = /^NG-(\d+)$/.exec(row.code);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 100);
    const code = `NG-${maxNum + 1}`;

    const entry = await tx.nonGrataEntry.create({
      data: {
        code,
        plateLettersAr,
        plateLettersEn,
        plateNumbers,
        plateNormalizedEn,
        plateNormalizedAr,
        govIdNumber,
        fullName: parsed.data.fullName || "Flagged Individual",
        organization: parsed.data.organization || "External / Unspecified",
        reason: parsed.data.reason,
        dateFlagged,
        isActive: true,
        createdByUserId: user.id,
        createdByName: user.fullName,
      },
    });

    // Sync matching applications to Non Grata status
    const orConditions: Array<Record<string, unknown>> = [];
    if (plateNumbers) {
      if (plateLettersEn) {
        orConditions.push({
          plateNumbers,
          plateLettersEn: { equals: plateLettersEn, mode: "insensitive" },
        });
      } else {
        orConditions.push({ plateNumbers });
      }
    }
    if (govIdNumber) {
      orConditions.push({ govIdNumber });
    }

    if (orConditions.length > 0) {
      await tx.vehicleApplication.updateMany({
        where: { OR: orConditions },
        data: {
          status: ApplicationStatus.NON_GRATA,
          permitNumber: "REVOKED",
        },
      });
    }

    return entry;
  });

  return NextResponse.json({ entry: serializeNonGrata(created) }, { status: 201 });
}
