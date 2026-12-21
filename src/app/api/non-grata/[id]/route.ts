import { NextResponse } from "next/server";
import { ApplicationStatus } from "@/generated/prisma/client";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function matchesBan(
  app: { plateNumbers: string; plateLettersEn: string; govIdNumber: string },
  ban: { plateNumbers: string; plateLettersEn: string; govIdNumber: string }
): boolean {
  const plateMatch =
    Boolean(ban.plateNumbers) &&
    app.plateNumbers.trim() === ban.plateNumbers.trim() &&
    (!ban.plateLettersEn ||
      app.plateLettersEn.toUpperCase() === ban.plateLettersEn.toUpperCase());
  const govMatch =
    Boolean(ban.govIdNumber) &&
    app.govIdNumber.trim() === ban.govIdNumber.trim();
  return plateMatch || govMatch;
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const target = await prisma.nonGrataEntry.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: "Non Grata entry not found." }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.nonGrataEntry.update({
      where: { id },
      data: { isActive: false },
    });

    const otherActiveBans = await tx.nonGrataEntry.findMany({
      where: { isActive: true, id: { not: id } },
      select: { plateNumbers: true, plateLettersEn: true, govIdNumber: true },
    });

    const flaggedApps = await tx.vehicleApplication.findMany({
      where: { status: ApplicationStatus.NON_GRATA },
      select: { id: true, plateNumbers: true, plateLettersEn: true, govIdNumber: true },
    });

    const toRestoreIds = flaggedApps
      .filter(
        (app) =>
          matchesBan(app, target) &&
          !otherActiveBans.some((other) => matchesBan(app, other))
      )
      .map((app) => app.id);

    if (toRestoreIds.length > 0) {
      await tx.vehicleApplication.updateMany({
        where: { id: { in: toRestoreIds } },
        data: {
          status: ApplicationStatus.PENDING_SECURITY_CLEARANCE,
          permitNumber: "",
        },
      });
    }
  });

  return NextResponse.json({ ok: true });
}
