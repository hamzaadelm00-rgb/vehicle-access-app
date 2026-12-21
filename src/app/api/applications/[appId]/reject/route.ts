import { NextResponse } from "next/server";
import { ApplicationStatus } from "@/generated/prisma/client";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeApplication } from "@/lib/serializers";

export async function POST(
  _request: Request,
  context: { params: Promise<{ appId: string }> }
) {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { appId: rawAppId } = await context.params;
  const appId = Number(rawAppId);
  if (!Number.isInteger(appId) || appId <= 0) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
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
    data: { status: ApplicationStatus.REJECTED },
  });

  return NextResponse.json({ application: serializeApplication(updated) });
}
