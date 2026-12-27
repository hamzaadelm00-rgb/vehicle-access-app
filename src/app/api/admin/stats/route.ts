import { NextResponse } from "next/server";
import { ApplicationStatus } from "@/generated/prisma/client";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { AdminStatsDTO } from "@/lib/types";

export async function GET() {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  const [companies, statusGroups, orgGroups, uniqueEmployees, nonGrataCount] =
    await Promise.all([
      prisma.company.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
      prisma.vehicleApplication.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.vehicleApplication.groupBy({
        by: ["organization"],
        _count: { _all: true },
      }),
      prisma.vehicleApplication.findMany({
        distinct: ["govIdNumber"],
        orderBy: { appId: "desc" },
        select: {
          govIdNumber: true,
          fullName: true,
          organization: true,
          employeeCardCode: true,
          email: true,
          mobile: true,
          whatsapp: true,
          govIdType: true,
          driversIdNumber: true,
          jobTrade: true,
          employeeNumber: true,
          subcontractor: true,
          thirdPartySponsor: true,
          dateJoined: true,
          reportsTo: true,
          iqamaExpiry: true,
          passportExpiry: true,
          insuranceExpiry: true,
          gender: true,
          nationality: true,
          dateOfBirth: true,
          passportNumber: true,
          language: true,
          safetyInductionDate: true,
          sponsorName: true,
        },
      }),
      prisma.nonGrataEntry.count({ where: { isActive: true } }),
    ]);

  let total = 0;
  let approved = 0;
  let pending = 0;
  let rejected = 0;

  for (const row of statusGroups) {
    const count = row._count._all;
    total += count;
    if (row.status === ApplicationStatus.APPROVED) approved = count;
    else if (row.status === ApplicationStatus.PENDING_SECURITY_CLEARANCE) pending = count;
    else if (row.status === ApplicationStatus.REJECTED) rejected = count;
  }

  const orgMap = new Map<string, number>();
  for (const c of companies) {
    orgMap.set(c.name, 0);
  }
  for (const row of orgGroups) {
    orgMap.set(row.organization, (orgMap.get(row.organization) ?? 0) + row._count._all);
  }

  const entries = Array.from(orgMap.entries()).sort((a, b) => b[1] - a[1]);
  const maxCount = Math.max(1, ...entries.map(([, v]) => v));

  const stats: AdminStatsDTO = {
    total,
    approved,
    pending,
    rejected,
    nonGrata: nonGrataCount,
    orgBreakdown: entries.map(([org, count]) => ({
      org,
      count,
      pct: Math.round((count / maxCount) * 100),
    })),
    uniqueEmployees,
  };

  return NextResponse.json(stats);
}
