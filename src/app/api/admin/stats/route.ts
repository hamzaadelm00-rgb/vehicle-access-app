import { NextResponse } from "next/server";
import { ApplicationStatus } from "@/generated/prisma/client";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { AdminStatsDTO } from "@/lib/types";

export async function GET() {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  const [companies, applications, nonGrataCount] = await Promise.all([
    prisma.company.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    prisma.vehicleApplication.findMany({ orderBy: { appId: "desc" } }),
    prisma.nonGrataEntry.count({ where: { isActive: true } }),
  ]);

  const orgMap = new Map<string, number>();
  for (const c of companies) {
    orgMap.set(c.name, 0);
  }

  const employeeMap = new Map<string, AdminStatsDTO["uniqueEmployees"][number]>();
  let approved = 0;
  let pending = 0;
  let rejected = 0;

  for (const app of applications) {
    if (app.status === ApplicationStatus.APPROVED) approved += 1;
    else if (app.status === ApplicationStatus.PENDING_SECURITY_CLEARANCE) pending += 1;
    else if (app.status === ApplicationStatus.REJECTED) rejected += 1;

    orgMap.set(app.organization, (orgMap.get(app.organization) ?? 0) + 1);

    if (!employeeMap.has(app.govIdNumber)) {
      employeeMap.set(app.govIdNumber, {
        govIdNumber: app.govIdNumber,
        fullName: app.fullName,
        organization: app.organization,
        employeeCardCode: app.employeeCardCode,
        email: app.email,
        mobile: app.mobile,
        whatsapp: app.whatsapp,
        govIdType: app.govIdType,
        driversIdNumber: app.driversIdNumber,
        jobTrade: app.jobTrade,
        employeeNumber: app.employeeNumber,
        subcontractor: app.subcontractor,
        thirdPartySponsor: app.thirdPartySponsor,
        dateJoined: app.dateJoined,
        reportsTo: app.reportsTo,
        iqamaExpiry: app.iqamaExpiry,
        passportExpiry: app.passportExpiry,
        insuranceExpiry: app.insuranceExpiry,
        gender: app.gender,
        nationality: app.nationality,
        dateOfBirth: app.dateOfBirth,
        passportNumber: app.passportNumber,
        language: app.language,
        safetyInductionDate: app.safetyInductionDate,
        sponsorName: app.sponsorName,
      });
    }
  }

  const entries = Array.from(orgMap.entries()).sort((a, b) => b[1] - a[1]);
  const maxCount = Math.max(1, ...entries.map(([, v]) => v));

  const stats: AdminStatsDTO = {
    total: applications.length,
    approved,
    pending,
    rejected,
    nonGrata: nonGrataCount,
    orgBreakdown: entries.map(([org, count]) => ({
      org,
      count,
      pct: Math.round((count / maxCount) * 100),
    })),
    uniqueEmployees: Array.from(employeeMap.values()),
  };

  return NextResponse.json(stats);
}
