import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Company ID is required." }, { status: 400 });
  }

  const count = await prisma.company.count();
  if (count <= 1) {
    return NextResponse.json(
      { error: "At least one organization must remain." },
      { status: 400 }
    );
  }

  const existing = await prisma.company.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Organization not found." }, { status: 404 });
  }

  await prisma.company.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
