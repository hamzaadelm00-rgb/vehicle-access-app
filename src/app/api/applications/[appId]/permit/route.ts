import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeApplication } from "@/lib/serializers";

const permitSchema = z.object({
  permitNumber: z.string().trim().max(120),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ appId: string }> }
) {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { appId: rawAppId } = await context.params;
  const appId = Number(rawAppId);
  if (!Number.isInteger(appId) || appId <= 0) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = permitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid permit number." },
      { status: 400 }
    );
  }

  const existing = await prisma.vehicleApplication.findUnique({ where: { appId } });
  if (!existing) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  const updated = await prisma.vehicleApplication.update({
    where: { appId },
    data: { permitNumber: parsed.data.permitNumber },
  });

  return NextResponse.json({ application: serializeApplication(updated) });
}
