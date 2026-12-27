import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ApplicationStatus, FileCategory, Prisma } from "@/generated/prisma/client";
import { requireApiAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildQrToken } from "@/lib/qr";
import { serializeApplication } from "@/lib/serializers";
import { normalizeSearchToken } from "@/lib/types";
import { saveValidatedUpload } from "@/lib/uploads";

const applicationFieldsSchema = z.object({
  organization: z.string().trim().min(1, "Organization is required."),
  subcontractor: z.string().trim().optional().default(""),
  thirdPartySponsor: z.string().trim().optional().default("No"),
  sponsorName: z.string().trim().optional().default(""),
  jobTrade: z.string().trim().optional().default(""),
  employeeNumber: z.string().trim().optional().default(""),
  employeeCardCode: z.string().trim().optional().default(""),
  reportsTo: z.string().trim().optional().default(""),
  dateJoined: z.string().trim().optional().default(""),
  safetyInductionDate: z.string().trim().optional().default(""),
  fullName: z.string().trim().min(1, "Full Name is required."),
  email: z.string().trim().optional().default(""),
  mobile: z.string().trim().min(1, "Mobile Number is required."),
  whatsapp: z.string().trim().optional().default(""),
  govIdType: z.string().trim().optional().default("Iqama"),
  govIdNumber: z.string().trim().min(1, "Gov ID Number is required."),
  driversIdNumber: z.string().trim().optional().default(""),
  passportNumber: z.string().trim().optional().default(""),
  nationality: z.string().trim().optional().default(""),
  gender: z.string().trim().optional().default("Male"),
  dateOfBirth: z.string().trim().optional().default(""),
  language: z.string().trim().optional().default("Arabic / English"),
  iqamaExpiry: z.string().trim().optional().default(""),
  passportExpiry: z.string().trim().optional().default(""),
  insuranceExpiry: z.string().trim().optional().default(""),
  plateLettersAr: z.string().trim().optional().default(""),
  plateLettersEn: z.string().trim().optional().default(""),
  plateNumbers: z.string().trim().min(1, "Plate Numbers are required."),
  registrationInfo: z.string().trim().optional().default(""),
  autoApprove: z.boolean().optional().default(false),
});

function formValue(formData: FormData, key: string): string {
  const val = formData.get(key);
  return typeof val === "string" ? val : "";
}

function getUtcDateBounds() {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const in30 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 30));
  const in30DaysStr = in30.toISOString().slice(0, 10);
  return { todayStr, in30DaysStr };
}

function buildExpiryWhere(
  expiryParam: string,
  todayStr: string,
  in30DaysStr: string
): Prisma.VehicleApplicationWhereInput | null {
  const activeStatuses: Prisma.VehicleApplicationWhereInput = {
    status: {
      in: [ApplicationStatus.PENDING_SECURITY_CLEARANCE, ApplicationStatus.APPROVED],
    },
  };

  const expiredCondition: Prisma.VehicleApplicationWhereInput = {
    OR: [
      { AND: [{ iqamaExpiry: { not: "" } }, { iqamaExpiry: { lt: todayStr } }] },
      { AND: [{ passportExpiry: { not: "" } }, { passportExpiry: { lt: todayStr } }] },
      { AND: [{ insuranceExpiry: { not: "" } }, { insuranceExpiry: { lt: todayStr } }] },
    ],
  };

  const expiringSoonCondition: Prisma.VehicleApplicationWhereInput = {
    OR: [
      {
        AND: [
          { iqamaExpiry: { gte: todayStr } },
          { iqamaExpiry: { lte: in30DaysStr } },
        ],
      },
      {
        AND: [
          { passportExpiry: { gte: todayStr } },
          { passportExpiry: { lte: in30DaysStr } },
        ],
      },
      {
        AND: [
          { insuranceExpiry: { gte: todayStr } },
          { insuranceExpiry: { lte: in30DaysStr } },
        ],
      },
    ],
  };

  if (expiryParam === "expired") {
    return { AND: [activeStatuses, expiredCondition] };
  }
  if (expiryParam === "expiring30") {
    return { AND: [activeStatuses, expiringSoonCondition] };
  }
  if (expiryParam === "issues") {
    return { AND: [activeStatuses, { OR: [expiredCondition, expiringSoonCondition] }] };
  }
  return null;
}

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (auth.errorResponse) return auth.errorResponse;
  const { user } = auth;

  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status") || "all";
    const orgParam = (searchParams.get("org") || "").trim();
    const expiryParam = (searchParams.get("expiry") || "all").trim();
    const search = (searchParams.get("search") || "").trim();
    const pageRaw = Number(searchParams.get("page") || "1");
    const limitRaw = Number(searchParams.get("limit") || "0");
    const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;
    const limit =
      Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(Math.floor(limitRaw), 100) : 0;

    const { todayStr, in30DaysStr } = getUtcDateBounds();
    const conditions: Prisma.VehicleApplicationWhereInput[] = [];

    const employeeScope: Prisma.VehicleApplicationWhereInput | null =
      user.role === "EMPLOYEE"
        ? {
            OR: [
              { submittedByUserId: user.id },
              { email: { equals: user.email, mode: "insensitive" } },
            ],
          }
        : null;

    if (employeeScope) {
      conditions.push(employeeScope);
    }

    if (statusParam === "pending") {
      conditions.push({ status: ApplicationStatus.PENDING_SECURITY_CLEARANCE });
    } else if (statusParam === "approved") {
      conditions.push({ status: ApplicationStatus.APPROVED });
    }

    if (orgParam && orgParam !== "all") {
      conditions.push({ organization: orgParam });
    }

    if (search) {
      const normalized = normalizeSearchToken(search);
      const numericCandidate = search.replace(/^#/, "").trim();
      const orClauses: Prisma.VehicleApplicationWhereInput[] = [
        { fullName: { contains: search, mode: "insensitive" } },
        { organization: { contains: search, mode: "insensitive" } },
        { govIdNumber: { contains: search, mode: "insensitive" } },
        { employeeCardCode: { contains: search, mode: "insensitive" } },
        { plateNumbers: { contains: search, mode: "insensitive" } },
        { plateLettersEn: { contains: search, mode: "insensitive" } },
        { plateLettersAr: { contains: search, mode: "insensitive" } },
        { plateNormalizedEn: { contains: normalized, mode: "insensitive" } },
        { plateNormalizedAr: { contains: normalized, mode: "insensitive" } },
        { permitNumber: { contains: search, mode: "insensitive" } },
        { qrToken: { contains: search, mode: "insensitive" } },
      ];
      if (/^\d+$/.test(numericCandidate)) {
        const parsedId = Number(numericCandidate);
        if (Number.isInteger(parsedId) && parsedId > 0) {
          orClauses.push({ appId: parsedId });
        }
      }
      conditions.push({ OR: orClauses });
    }

    const expiryWhere = buildExpiryWhere(expiryParam, todayStr, in30DaysStr);
    if (expiryWhere) {
      conditions.push(expiryWhere);
    }

    const where: Prisma.VehicleApplicationWhereInput =
      conditions.length > 0 ? { AND: conditions } : {};

    const scopeWhere = (extra?: Prisma.VehicleApplicationWhereInput): Prisma.VehicleApplicationWhereInput => {
      if (employeeScope && extra) return { AND: [employeeScope, extra] };
      if (employeeScope) return employeeScope;
      return extra ?? {};
    };

    const expiredSummaryWhere = scopeWhere(buildExpiryWhere("expired", todayStr, in30DaysStr)!);
    const expiringSummaryWhere = scopeWhere(buildExpiryWhere("expiring30", todayStr, in30DaysStr)!);

    const [
      records,
      total,
      pendingCount,
      approvedCount,
      allCount,
      expiredCount,
      expiringSoonCount,
    ] = await Promise.all([
      prisma.vehicleApplication.findMany({
        where,
        orderBy: { appId: "desc" },
        ...(limit > 0 ? { skip: (page - 1) * limit, take: limit } : {}),
      }),
      prisma.vehicleApplication.count({ where }),
      prisma.vehicleApplication.count({
        where: scopeWhere({ status: ApplicationStatus.PENDING_SECURITY_CLEARANCE }),
      }),
      prisma.vehicleApplication.count({
        where: scopeWhere({ status: ApplicationStatus.APPROVED }),
      }),
      prisma.vehicleApplication.count({ where: scopeWhere() }),
      prisma.vehicleApplication.count({ where: expiredSummaryWhere }),
      prisma.vehicleApplication.count({ where: expiringSummaryWhere }),
    ]);

    const effectiveLimit = limit > 0 ? limit : Math.max(1, total);
    const totalPages = Math.max(1, Math.ceil(total / effectiveLimit));

    return NextResponse.json({
      applications: records.map(serializeApplication),
      counts: {
        pending: pendingCount,
        approved: approvedCount,
        all: allCount,
      },
      expirySummary: {
        expiredCount,
        expiringSoonCount,
      },
      total,
      page,
      limit,
      totalPages,
    });
  } catch (err) {
    console.error("[Applications] GET error:", err);
    return NextResponse.json({ error: "Failed to load applications." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(["ADMINISTRATOR", "EMPLOYEE"]);
  if (auth.errorResponse) return auth.errorResponse;
  const { user } = auth;

  try {
    const contentType = request.headers.get("content-type") || "";
    let rawFields: Record<string, unknown>;
    let pdfFile: File | null = null;
    let photoFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      rawFields = {
        organization: formValue(formData, "organization"),
        subcontractor: formValue(formData, "subcontractor"),
        thirdPartySponsor: formValue(formData, "thirdPartySponsor") || "No",
        sponsorName: formValue(formData, "sponsorName"),
        jobTrade: formValue(formData, "jobTrade"),
        employeeNumber: formValue(formData, "employeeNumber"),
        employeeCardCode: formValue(formData, "employeeCardCode"),
        reportsTo: formValue(formData, "reportsTo"),
        dateJoined: formValue(formData, "dateJoined"),
        safetyInductionDate: formValue(formData, "safetyInductionDate"),
        fullName: formValue(formData, "fullName"),
        email: formValue(formData, "email"),
        mobile: formValue(formData, "mobile"),
        whatsapp: formValue(formData, "whatsapp"),
        govIdType: formValue(formData, "govIdType") || "Iqama",
        govIdNumber: formValue(formData, "govIdNumber"),
        driversIdNumber: formValue(formData, "driversIdNumber"),
        passportNumber: formValue(formData, "passportNumber"),
        nationality: formValue(formData, "nationality"),
        gender: formValue(formData, "gender") || "Male",
        dateOfBirth: formValue(formData, "dateOfBirth"),
        language: formValue(formData, "language") || "Arabic / English",
        iqamaExpiry: formValue(formData, "iqamaExpiry"),
        passportExpiry: formValue(formData, "passportExpiry"),
        insuranceExpiry: formValue(formData, "insuranceExpiry"),
        plateLettersAr: formValue(formData, "plateLettersAr"),
        plateLettersEn: formValue(formData, "plateLettersEn"),
        plateNumbers: formValue(formData, "plateNumbers"),
        registrationInfo: formValue(formData, "registrationInfo"),
        autoApprove: false,
      };

      const rawPdf = formData.get("documentsPdf");
      if (rawPdf instanceof File && rawPdf.size > 0) {
        pdfFile = rawPdf;
      }
      const rawPhoto = formData.get("vehiclePhoto");
      if (rawPhoto instanceof File && rawPhoto.size > 0) {
        photoFile = rawPhoto;
      }
    } else {
      const json = await request.json().catch(() => null);
      if (!json || typeof json !== "object") {
        return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
      }
      rawFields = json as Record<string, unknown>;
    }

    const parsed = applicationFieldsSchema.safeParse(rawFields);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const plateLettersEn = data.plateLettersEn.toUpperCase().trim();
    const plateLettersAr = data.plateLettersAr.trim();
    const plateNumbers = data.plateNumbers.replace(/[^0-9]/g, "").trim();

    if (!plateNumbers || (!plateLettersEn && !plateLettersAr)) {
      return NextResponse.json(
        { error: "Please enter Plate Numbers and at least English or Arabic Plate Letters." },
        { status: 400 }
      );
    }

    const wantsAutoApprove = Boolean(data.autoApprove);
    if (wantsAutoApprove && user.role !== "ADMINISTRATOR") {
      return NextResponse.json(
        { error: "Only administrators can directly assign and approve vehicles." },
        { status: 403 }
      );
    }

    let savedPdf: { id: string; originalName: string } | null = null;
    let savedPhoto: { id: string; originalName: string } | null = null;

    if (pdfFile) {
      try {
        savedPdf = await saveValidatedUpload(pdfFile, FileCategory.CONSOLIDATED_PDF);
      } catch (err) {
        return NextResponse.json(
          { error: err instanceof Error ? err.message : "Invalid PDF upload." },
          { status: 400 }
        );
      }
    }

    if (photoFile) {
      try {
        savedPhoto = await saveValidatedUpload(photoFile, FileCategory.VEHICLE_PHOTO);
      } catch (err) {
        return NextResponse.json(
          { error: err instanceof Error ? err.message : "Invalid photo upload." },
          { status: 400 }
        );
      }
    }

    const plateNormalizedEn = normalizeSearchToken(`${plateLettersEn}${plateNumbers}`);
    const plateNormalizedAr = normalizeSearchToken(`${plateLettersAr}${plateNumbers}`);
    const employeeCardCode =
      data.employeeCardCode.trim() || `EMP-${Math.floor(1100 + Math.random() * 8800)}`;

    // Check active Non Grata entries to immediately flag banned plates or Gov IDs
    const activeBans = await prisma.nonGrataEntry.findMany({ where: { isActive: true } });
    const isBanned = activeBans.some((ban) => {
      const plateMatch =
        ban.plateNumbers &&
        ban.plateNumbers.trim() === plateNumbers &&
        (!ban.plateLettersEn || ban.plateLettersEn.toUpperCase() === plateLettersEn);
      const govMatch =
        ban.govIdNumber && ban.govIdNumber.trim() === data.govIdNumber.trim();
      return Boolean(plateMatch || govMatch);
    });

    const initialStatus = isBanned
      ? ApplicationStatus.NON_GRATA
      : wantsAutoApprove
        ? ApplicationStatus.APPROVED
        : ApplicationStatus.PENDING_SECURITY_CLEARANCE;

    const tempToken = `TEMP-${crypto.randomUUID()}`;

    const finalRecord = await prisma.$transaction(async (tx) => {
      const created = await tx.vehicleApplication.create({
        data: {
          status: initialStatus,
          workflowType: "Vehicle Access Pass",
          formVariant: wantsAutoApprove ? "Admin Direct Assignment" : "Full Registration",
          fullName: data.fullName,
          email: data.email,
          mobile: data.mobile,
          whatsapp: data.whatsapp,
          govIdType: data.govIdType,
          govIdNumber: data.govIdNumber,
          driversIdNumber: data.driversIdNumber,
          jobTrade: data.jobTrade,
          employeeNumber: data.employeeNumber,
          employeeCardCode,
          organization: data.organization,
          subcontractor: data.subcontractor,
          thirdPartySponsor: data.thirdPartySponsor,
          dateJoined: data.dateJoined,
          reportsTo: data.reportsTo,
          iqamaExpiry: data.iqamaExpiry,
          passportExpiry: data.passportExpiry,
          insuranceExpiry: data.insuranceExpiry,
          gender: data.gender,
          nationality: data.nationality,
          dateOfBirth: data.dateOfBirth,
          passportNumber: data.passportNumber,
          language: data.language,
          safetyInductionDate: data.safetyInductionDate,
          sponsorName: data.sponsorName,
          submittedBy: wantsAutoApprove ? "Administrator" : user.roleLabel,
          submittedByUserId: user.id,
          plateLettersAr,
          plateLettersEn,
          plateNumbers,
          plateNormalizedEn,
          plateNormalizedAr,
          registrationInfo: data.registrationInfo,
          permitNumber: isBanned ? "REVOKED" : "",
          qrToken: tempToken,
          documentsPdfName: savedPdf?.originalName ?? "",
          documentsPdfFileId: savedPdf?.id ?? null,
          vehiclePhotoName: savedPhoto?.originalName ?? "",
          vehiclePhotoFileId: savedPhoto?.id ?? null,
          approvedByUserId: wantsAutoApprove && !isBanned ? user.id : null,
          approvedAt: wantsAutoApprove && !isBanned ? new Date() : null,
        },
      });

      const qrToken = buildQrToken(created.appId, plateLettersEn, plateNumbers);
      const permitNumber = isBanned
        ? "REVOKED"
        : wantsAutoApprove
          ? `VMS-2026-${String(created.appId).padStart(4, "0")}`
          : "";

      return tx.vehicleApplication.update({
        where: { id: created.id },
        data: { qrToken, permitNumber },
      });
    });

    return NextResponse.json(
      { application: serializeApplication(finalRecord) },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Applications] POST error:", err);
    return NextResponse.json({ error: "Failed to create vehicle application." }, { status: 500 });
  }
}
