import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { STATUS_LABELS, formatDisplayTimestamp, type ApplicationStatusKey } from "@/lib/types";

const EXPORT_HEADERS = [
  "App ID",
  "Submitted At",
  "Status",
  "Workflow Type",
  "Form Variant",
  "Full Name",
  "Email",
  "Mobile",
  "WhatsApp",
  "Gov ID Type",
  "Gov ID Number",
  "Driver's ID Number",
  "Job/Trade",
  "Employee #",
  "Organization",
  "Subcontractor",
  "3rd-Party Sponsor",
  "Date Joined",
  "Reports To",
  "Iqama Expiry",
  "Passport Expiry",
  "Insurance Expiry",
  "Gender",
  "Nationality",
  "Date of Birth",
  "Passport Number",
  "Language",
  "Safety Induction Date",
  "Sponsor Name",
  "Submitted By",
  "Plate Letters AR",
  "Plate Letters EN",
  "Plate Numbers",
  "Permit Number",
];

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

export async function GET(request: Request) {
  const auth = await requireApiAuth(["ADMINISTRATOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const format = (searchParams.get("format") || "xlsx").toLowerCase();
  const dateStamp = new Date().toISOString().split("T")[0];

  const applications = await prisma.vehicleApplication.findMany({
    orderBy: { appId: "desc" },
  });

  const rows = applications.map((a) => [
    `#${a.appId}`,
    formatDisplayTimestamp(a.submittedAt),
    STATUS_LABELS[a.status as ApplicationStatusKey],
    a.workflowType,
    a.formVariant,
    a.fullName,
    a.email,
    a.mobile,
    a.whatsapp,
    a.govIdType,
    a.govIdNumber,
    a.driversIdNumber,
    a.jobTrade,
    a.employeeNumber,
    a.organization,
    a.subcontractor,
    a.thirdPartySponsor,
    a.dateJoined,
    a.reportsTo,
    a.iqamaExpiry,
    a.passportExpiry,
    a.insuranceExpiry,
    a.gender,
    a.nationality,
    a.dateOfBirth,
    a.passportNumber,
    a.language,
    a.safetyInductionDate,
    a.sponsorName,
    a.submittedBy,
    a.plateLettersAr,
    a.plateLettersEn,
    a.plateNumbers,
    a.permitNumber,
  ]);

  if (format === "csv") {
    const csvContent =
      "\uFEFF" +
      [
        EXPORT_HEADERS.map(escapeCsvCell).join(","),
        ...rows.map((r) => r.map(escapeCsvCell).join(",")),
      ].join("\r\n");

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="Taawon_P3_VMS_Export_${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Ta'awon P3: VMS";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Vehicle Applications", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  const headerRow = sheet.addRow(EXPORT_HEADERS);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF0F294A" },
    };
    cell.alignment = { vertical: "middle", horizontal: "left" };
    cell.border = {
      bottom: { style: "thin", color: { argb: "FF1B3B66" } },
    };
  });
  headerRow.height = 24;

  for (const r of rows) {
    sheet.addRow(r.map(sanitizeSpreadsheetValue));
  }

  sheet.columns.forEach((col, i) => {
    const headerLen = EXPORT_HEADERS[i]?.length ?? 12;
    col.width = Math.min(36, Math.max(14, headerLen + 6));
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const bytes = new Uint8Array(buffer as ArrayBuffer);

  return new NextResponse(bytes, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="Taawon_P3_VMS_Export_${dateStamp}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
