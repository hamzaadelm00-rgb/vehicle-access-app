import { NextResponse } from "next/server";
import { z } from "zod";
import { UserRole } from "@/generated/prisma/client";
import { hashPassword, requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ROLE_LABELS,
  formatDisplayTimestamp,
  type UserAccountDTO,
  type UserRoleKey,
} from "@/lib/types";

const createUserSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  role: z.enum(["ADMINISTRATOR", "GATE_SECURITY", "EMPLOYEE"]),
});

function serializeUser(u: {
  id: string;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
}): UserAccountDTO {
  const role = u.role as UserRoleKey;
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    role,
    roleLabel: ROLE_LABELS[role],
    isActive: u.isActive,
    createdAt: formatDisplayTimestamp(u.createdAt),
  };
}

export async function GET() {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ users: users.map(serializeUser) });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid user payload." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json(
      { error: "An account with that email already exists." },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const created = await prisma.user.create({
    data: {
      fullName: parsed.data.fullName,
      email,
      passwordHash,
      role: parsed.data.role as UserRole,
      isActive: true,
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ user: serializeUser(created) }, { status: 201 });
}
