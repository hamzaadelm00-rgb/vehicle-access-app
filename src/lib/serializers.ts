import "server-only";
import type { NonGrataEntry, VehicleApplication } from "@/generated/prisma/client";
import {
  STATUS_LABELS,
  formatDisplayTimestamp,
  type ApplicationDTO,
  type ApplicationStatusKey,
  type NonGrataDTO,
} from "@/lib/types";

export function serializeApplication(record: VehicleApplication): ApplicationDTO {
  const statusKey = record.status as ApplicationStatusKey;
  return {
    id: record.id,
    appId: record.appId,
    submittedAt: formatDisplayTimestamp(record.submittedAt),
    submittedAtIso: record.submittedAt.toISOString(),
    status: STATUS_LABELS[statusKey],
    statusKey,
    workflowType: record.workflowType,
    formVariant: record.formVariant,
    fullName: record.fullName,
    email: record.email,
    mobile: record.mobile,
    whatsapp: record.whatsapp,
    govIdType: record.govIdType,
    govIdNumber: record.govIdNumber,
    driversIdNumber: record.driversIdNumber,
    jobTrade: record.jobTrade,
    employeeNumber: record.employeeNumber,
    employeeCardCode: record.employeeCardCode,
    organization: record.organization,
    subcontractor: record.subcontractor,
    thirdPartySponsor: record.thirdPartySponsor,
    dateJoined: record.dateJoined,
    reportsTo: record.reportsTo,
    iqamaExpiry: record.iqamaExpiry,
    passportExpiry: record.passportExpiry,
    insuranceExpiry: record.insuranceExpiry,
    gender: record.gender,
    nationality: record.nationality,
    dateOfBirth: record.dateOfBirth,
    passportNumber: record.passportNumber,
    language: record.language,
    safetyInductionDate: record.safetyInductionDate,
    sponsorName: record.sponsorName,
    submittedBy: record.submittedBy,
    plateLettersAr: record.plateLettersAr,
    plateLettersEn: record.plateLettersEn,
    plateNumbers: record.plateNumbers,
    registrationInfo: record.registrationInfo,
    permitNumber: record.permitNumber,
    qrToken: record.qrToken,
    documentsPdfName: record.documentsPdfName,
    documentsPdfFileId: record.documentsPdfFileId,
    vehiclePhotoName: record.vehiclePhotoName,
    vehiclePhotoFileId: record.vehiclePhotoFileId,
    rejectionReason: record.rejectionReason ?? null,
    reviewedByName: record.reviewedByName ?? null,
    reviewedAt: record.reviewedAt ? formatDisplayTimestamp(record.reviewedAt) : null,
  };
}

export function serializeNonGrata(record: NonGrataEntry): NonGrataDTO {
  return {
    id: record.id,
    code: record.code,
    plateLettersAr: record.plateLettersAr,
    plateLettersEn: record.plateLettersEn,
    plateNumbers: record.plateNumbers,
    govIdNumber: record.govIdNumber,
    fullName: record.fullName,
    organization: record.organization,
    reason: record.reason,
    dateFlagged: record.dateFlagged,
    createdByName: record.createdByName ?? null,
  };
}
