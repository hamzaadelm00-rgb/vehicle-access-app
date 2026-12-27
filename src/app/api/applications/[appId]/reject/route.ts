import { NextResponse } from "next/server";
import { z } from "zod";
import { ApplicationStatus } from "@/generated/prisma/client";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeApplication } from "@/lib/serializers";

const rejectSchema = z.object({
  reason: z.string().trim().max(500).optional(),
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
  const parsed = rejectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid rejection payload." },
      { status: 400 }
    );
  }

  const existing = await prisma.vehicleApplication.findUnique({ where: { appId } });
  if (!existing) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  if (existing.status === ApplicationStatus.NON_GRATA) {
    return NextResponse.json(
      { error: "Cannot reject a Non Grata record." },
      { status: 400 }
    );
  }

  const updated = await prisma.vehicleApplication.update({
    where: { appId },
    data: {
      status: ApplicationStatus.REJECTED,
      rejectionReason: parsed.data.reason?.trim() || null,
      reviewedByName: user.fullName,
      reviewedAt: new Date(),
    },
  });

  return NextResponse.json({ application: serializeApplication(updated) });
}
