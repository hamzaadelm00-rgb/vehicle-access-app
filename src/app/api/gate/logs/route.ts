import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDisplayTimestamp, type GateScanLogDTO } from "@/lib/types";

function sanitizeSpreadsheetValue(v: unknown): string {
  const str = String(v ?? "");
  if (str.length > 0 && /^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function escapeCsvCell(v: unknown): string {
  return `"${sanitizeSpreadsheetValue(v).replace(/"/g, '""')}"`;
}

function verdictLabel(verdict: GateScanLogDTO["verdict"]): string {
  switch (verdict) {
    case "AUTHORIZED":
      return "Authorized";
    case "PENDING_OR_REJECTED":
      return "Not Yet Authorized";
    case "BLACKLISTED":
      return "Non Grata";
    case "NOT_FOUND":
    default:
      return "Not Found";
  }
}

export async function GET(request: Request) {
  const auth = await requireApiAuth(["ADMINISTRATOR", "GATE_SECURITY"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const limitRaw = Number(searchParams.get("limit") || "20");
  const limit =
    Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(Math.floor(limitRaw), 100) : 20;
  const format = (searchParams.get("format") || "json").toLowerCase();

  const rawLogs = await prisma.gateScanLog.findMany({
    orderBy: { scannedAt: "desc" },
    take: limit,
  });

  const userIds = Array.from(
    new Set(rawLogs.map((l) => l.scannedByUserId).filter((v): v is string => Boolean(v)))
  );
  const appIds = Array.from(
    new Set(rawLogs.map((l) => l.matchedAppId).filter((v): v is number => typeof v === "number"))
  );
  const ngCodes = Array.from(
    new Set(rawLogs.map((l) => l.matchedNonGrataCode).filter((v): v is string => Boolean(v)))
  );

  const [users, apps, nonGratas] = await Promise.all([
    userIds.length
      ? prisma.user.findMany({
          where: { id: { in: userIds } },
          select: { id: true, fullName: true },
        })
      : [],
    appIds.length
      ? prisma.vehicleApplication.findMany({
          where: { appId: { in: appIds } },
          select: {
            appId: true,
            plateLettersEn: true,
            plateNumbers: true,
            fullName: true,
          },
        })
      : [],
    ngCodes.length
      ? prisma.nonGrataEntry.findMany({
          where: { code: { in: ngCodes } },
          select: {
            code: true,
            plateLettersEn: true,
            plateNumbers: true,
            fullName: true,
          },
        })
      : [],
  ]);

  const userMap = new Map(users.map((u) => [u.id, u.fullName]));
  const appMap = new Map(apps.map((a) => [a.appId, a]));
  const ngMap = new Map(nonGratas.map((n) => [n.code, n]));

  const logs: GateScanLogDTO[] = rawLogs.map((log) => {
    const app = log.matchedAppId ? appMap.get(log.matchedAppId) : undefined;
    const ng = log.matchedNonGrataCode ? ngMap.get(log.matchedNonGrataCode) : undefined;

    const matchedPlate = ng
      ? `${ng.plateLettersEn} ${ng.plateNumbers}`.trim()
      : app
        ? `${app.plateLettersEn} ${app.plateNumbers}`.trim()
        : "";
    const matchedName = ng?.fullName ?? app?.fullName ?? "";

    return {
      id: log.id,
      query: log.query,
      verdict: log.verdict as GateScanLogDTO["verdict"],
      matchedAppId: log.matchedAppId,
      matchedNonGrataCode: log.matchedNonGrataCode,
      matchedPlate,
      matchedName,
      scannedByName: (log.scannedByUserId && userMap.get(log.scannedByUserId)) || "Gate Officer",
      scannedAt: formatDisplayTimestamp(log.scannedAt),
      scannedAtIso: log.scannedAt.toISOString(),
    };
  });

  if (format === "csv") {
    const dateStamp = new Date().toISOString().split("T")[0];
    const headers = [
      "Timestamp",
      "Query",
      "Verdict",
      "Matched Plate",
      "Matched Person",
      "Ref ID",
      "Guard",
    ];
    const rows = logs.map((l) => [
      l.scannedAt,
      l.query,
      verdictLabel(l.verdict),
      l.matchedPlate || "—",
      l.matchedName || "—",
      l.matchedNonGrataCode || (l.matchedAppId ? `#${l.matchedAppId}` : "—"),
      l.scannedByName,
    ]);
    const csvContent =
      "\uFEFF" +
      [headers.map(escapeCsvCell).join(","), ...rows.map((r) => r.map(escapeCsvCell).join(","))].join(
        "\r\n"
      );

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="Taawon_P3_Gate_Logs_${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json({ logs });
}
