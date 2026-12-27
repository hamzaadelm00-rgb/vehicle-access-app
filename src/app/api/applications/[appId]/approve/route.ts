import { NextResponse } from "next/server";
import { z } from "zod";
import { ApplicationStatus } from "@/generated/prisma/client";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeApplication } from "@/lib/serializers";

const approveSchema = z.object({
  permitNumber: z.string().trim().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ appId: string }> }
) {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;
  const { user } = auth;

  const { appId: rawAppId } = await context.params;
  const appId = Number(rawAppId);
  if (!Number.isInteger(appId) || appId <= 0) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = approveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid payload." },
      { status: 400 }
    );
  }

  const existing = await prisma.vehicleApplication.findUnique({ where: { appId } });
  if (!existing) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  if (existing.status === ApplicationStatus.NON_GRATA) {
    return NextResponse.json(
      { error: "Cannot approve a Non Grata record. Lift the ban first." },
      { status: 400 }
    );
  }

  const permitNumber =
    parsed.data.permitNumber?.trim() ||
    existing.permitNumber ||
    `VMS-2026-${String(appId).padStart(4, "0")}`;

  const now = new Date();
  const updated = await prisma.vehicleApplication.update({
    where: { appId },
    data: {
      status: ApplicationStatus.APPROVED,
      permitNumber,
      approvedByUserId: user.id,
      approvedAt: now,
      reviewedByName: user.fullName,
      reviewedAt: now,
      rejectionReason: null,
    },
  });

  return NextResponse.json({ application: serializeApplication(updated) });
}
