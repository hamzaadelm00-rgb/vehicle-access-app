import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeApplication } from "@/lib/serializers";

export async function GET(
  _request: Request,
  context: { params: Promise<{ appId: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.errorResponse) return auth.errorResponse;
  const { user } = auth;

  const { appId: rawAppId } = await context.params;
  const appId = Number(rawAppId);
  if (!Number.isInteger(appId) || appId <= 0) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }

  const record = await prisma.vehicleApplication.findUnique({ where: { appId } });
  if (!record) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  if (
    user.role === "EMPLOYEE" &&
    record.submittedByUserId !== user.id &&
    record.email.toLowerCase() !== user.email.toLowerCase()
  ) {
    return NextResponse.json(
      { error: "You can only view your own vehicle applications." },
      { status: 403 }
    );
  }

  return NextResponse.json({ application: serializeApplication(record) });
}
