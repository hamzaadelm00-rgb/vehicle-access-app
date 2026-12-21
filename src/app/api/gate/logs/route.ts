import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await requireApiAuth(["ADMINISTRATOR", "GATE_SECURITY"]);
  if (auth.errorResponse) return auth.errorResponse;

  const logs = await prisma.gateScanLog.findMany({
    orderBy: { scannedAt: "desc" },
    take: 10,
  });

  return NextResponse.json({ logs });
}
