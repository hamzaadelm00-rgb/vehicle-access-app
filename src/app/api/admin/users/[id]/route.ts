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

const patchUserSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(["ADMINISTRATOR", "GATE_SECURITY", "EMPLOYEE"]).optional(),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;
  const { user: currentUser } = auth;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "User ID is required." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (id === currentUser.id) {
    if (parsed.data.isActive === false) {
      return NextResponse.json(
        { error: "You cannot deactivate your own account." },
        { status: 400 }
      );
    }
    if (parsed.data.role && parsed.data.role !== "ADMINISTRATOR") {
      return NextResponse.json(
        { error: "You cannot remove Administrator role from your own account." },
        { status: 400 }
      );
    }
  }

  const data: Record<string, unknown> = {};
  if (typeof parsed.data.isActive === "boolean") data.isActive = parsed.data.isActive;
  if (parsed.data.role) data.role = parsed.data.role as UserRole;
  if (parsed.data.password) {
    data.passwordHash = await hashPassword(parsed.data.password);
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No changes provided." }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  const role = updated.role as UserRoleKey;
  const dto: UserAccountDTO = {
    id: updated.id,
    email: updated.email,
    fullName: updated.fullName,
    role,
    roleLabel: ROLE_LABELS[role],
    isActive: updated.isActive,
    createdAt: formatDisplayTimestamp(updated.createdAt),
  };

  return NextResponse.json({ user: dto });
}
