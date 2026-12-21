import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const companySchema = z.object({
  name: z.string().trim().min(1, "Organization name is required.").max(120),
});

export async function GET() {
  const auth = await requireApiAuth();
  if (auth.errorResponse) return auth.errorResponse;

  const companies = await prisma.company.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, sortOrder: true },
  });

  return NextResponse.json({ companies });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = companySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid organization name." },
      { status: 400 }
    );
  }

  const name = parsed.data.name;
  const existing = await prisma.company.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });

  if (existing) {
    return NextResponse.json(
      { error: "Company already exists in dropdown list." },
      { status: 409 }
    );
  }

  const last = await prisma.company.findFirst({
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  const company = await prisma.company.create({
    data: { name, sortOrder: (last?.sortOrder ?? -1) + 1 },
    select: { id: true, name: true, sortOrder: true },
  });

  return NextResponse.json({ company }, { status: 201 });
}
