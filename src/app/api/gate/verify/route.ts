import { NextResponse } from "next/server";
import { ApplicationStatus, GateVerdict } from "@/generated/prisma/client";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { extractAndVerifyQrToken } from "@/lib/qr";
import { serializeApplication } from "@/lib/serializers";
import { normalizeSearchToken, type GateVerdictResponse } from "@/lib/types";

export async function GET(request: Request) {
  const auth = await requireApiAuth(["ADMINISTRATOR", "GATE_SECURITY"]);
  if (auth.errorResponse) return auth.errorResponse;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get("q") || "").trim();
  const shouldLog = searchParams.get("log") !== "false";

  if (!rawQuery) {
    const idle: GateVerdictResponse = { type: "idle", query: "" };
    return NextResponse.json(idle);
  }

  const qrCheck = extractAndVerifyQrToken(rawQuery);
  const q = normalizeSearchToken(qrCheck.token);
  if (!q) {
    const idle: GateVerdictResponse = { type: "idle", query: rawQuery };
    return NextResponse.json(idle);
  }

  // Priority 1: Check active Non Grata blacklist first
  const activeBans = await prisma.nonGrataEntry.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  const bannedMatch = activeBans.find((ban) => {
    return (
      (ban.plateNumbers && normalizeSearchToken(ban.plateNumbers).includes(q)) ||
      (ban.plateLettersEn && normalizeSearchToken(ban.plateLettersEn).includes(q)) ||
      (ban.plateLettersAr && normalizeSearchToken(ban.plateLettersAr).includes(q)) ||
      (ban.plateNormalizedEn && ban.plateNormalizedEn.includes(q)) ||
      (ban.plateNormalizedAr && ban.plateNormalizedAr.includes(q)) ||
      (ban.govIdNumber && normalizeSearchToken(ban.govIdNumber).includes(q))
    );
  });

  if (bannedMatch) {
    if (shouldLog) {
      await prisma.gateScanLog.create({
        data: {
          query: rawQuery,
          verdict: GateVerdict.BLACKLISTED,
          matchedNonGrataCode: bannedMatch.code,
          scannedByUserId: user.id,
        },
      });
    }

    const res: GateVerdictResponse = {
      type: "blacklisted",
      query: rawQuery,
      nonGrata: {
        code: bannedMatch.code,
        plateLettersAr: bannedMatch.plateLettersAr,
        plateLettersEn: bannedMatch.plateLettersEn,
        plateNumbers: bannedMatch.plateNumbers,
        govIdNumber: bannedMatch.govIdNumber,
        fullName: bannedMatch.fullName,
        organization: bannedMatch.organization,
        reason: bannedMatch.reason,
      },
    };
    return NextResponse.json(res);
  }

  // Priority 2: Search Vehicle Applications
  const apps = await prisma.vehicleApplication.findMany({
    orderBy: { appId: "desc" },
  });

  const matchedApp = apps.find((app) => {
    return (
      normalizeSearchToken(app.plateNumbers).includes(q) ||
      normalizeSearchToken(app.plateLettersEn).includes(q) ||
      normalizeSearchToken(app.plateLettersAr).includes(q) ||
      app.plateNormalizedEn.includes(q) ||
      app.plateNormalizedAr.includes(q) ||
      normalizeSearchToken(app.qrToken).includes(q) ||
      normalizeSearchToken(app.employeeCardCode).includes(q) ||
      normalizeSearchToken(app.govIdNumber).includes(q)
    );
  });

  if (!matchedApp) {
    if (shouldLog) {
      await prisma.gateScanLog.create({
        data: {
          query: rawQuery,
          verdict: GateVerdict.NOT_FOUND,
          scannedByUserId: user.id,
        },
      });
    }
    const res: GateVerdictResponse = { type: "not-found", query: rawQuery };
    return NextResponse.json(res);
  }

  if (matchedApp.status === ApplicationStatus.NON_GRATA) {
    if (shouldLog) {
      await prisma.gateScanLog.create({
        data: {
          query: rawQuery,
          verdict: GateVerdict.BLACKLISTED,
          matchedAppId: matchedApp.appId,
          scannedByUserId: user.id,
        },
      });
    }
    const res: GateVerdictResponse = {
      type: "blacklisted",
      query: rawQuery,
      nonGrata: {
        plateLettersAr: matchedApp.plateLettersAr,
        plateLettersEn: matchedApp.plateLettersEn,
        plateNumbers: matchedApp.plateNumbers,
        govIdNumber: matchedApp.govIdNumber,
        fullName: matchedApp.fullName,
        organization: matchedApp.organization,
        reason: "Flagged as Non Grata in Vehicle Management System.",
      },
    };
    return NextResponse.json(res);
  }

  if (matchedApp.status === ApplicationStatus.APPROVED) {
    if (shouldLog) {
      await prisma.gateScanLog.create({
        data: {
          query: rawQuery,
          verdict: GateVerdict.AUTHORIZED,
          matchedAppId: matchedApp.appId,
          scannedByUserId: user.id,
        },
      });
    }
    const res: GateVerdictResponse = {
      type: "authorized",
      query: rawQuery,
      application: serializeApplication(matchedApp),
    };
    return NextResponse.json(res);
  }

  if (shouldLog) {
    await prisma.gateScanLog.create({
      data: {
        query: rawQuery,
        verdict: GateVerdict.PENDING_OR_REJECTED,
        matchedAppId: matchedApp.appId,
        scannedByUserId: user.id,
      },
    });
  }

  const res: GateVerdictResponse = {
    type: "pending-or-rejected",
    query: rawQuery,
    application: serializeApplication(matchedApp),
  };
  return NextResponse.json(res);
}
