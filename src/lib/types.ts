export type UserRoleKey = "ADMINISTRATOR" | "GATE_SECURITY" | "EMPLOYEE";
export type UserRoleLabel = "Administrator" | "Gate Security" | "Employee";

export type ApplicationStatusKey =
  | "PENDING_SECURITY_CLEARANCE"
  | "APPROVED"
  | "REJECTED"
  | "NON_GRATA";

export type ApplicationStatusLabel =
  | "Pending Security Clearance"
  | "Approved"
  | "Rejected"
  | "Non Grata";

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRoleKey;
  roleLabel: UserRoleLabel;
}

export interface UserAccountDTO {
  id: string;
  email: string;
  fullName: string;
  role: UserRoleKey;
  roleLabel: UserRoleLabel;
  isActive: boolean;
  createdAt: string;
}

export interface CompanyDTO {
  id: string;
  name: string;
  sortOrder: number;
}

export interface ApplicationDTO {
  id: string;
  appId: number;
  submittedAt: string;
  submittedAtIso: string;
  status: ApplicationStatusLabel;
  statusKey: ApplicationStatusKey;
  workflowType: string;
  formVariant: string;
  fullName: string;
  email: string;
  mobile: string;
  whatsapp: string;
  govIdType: string;
  govIdNumber: string;
  driversIdNumber: string;
  jobTrade: string;
  employeeNumber: string;
  employeeCardCode: string;
  organization: string;
  subcontractor: string;
  thirdPartySponsor: string;
  dateJoined: string;
  reportsTo: string;
  iqamaExpiry: string;
  passportExpiry: string;
  insuranceExpiry: string;
  gender: string;
  nationality: string;
  dateOfBirth: string;
  passportNumber: string;
  language: string;
  safetyInductionDate: string;
  sponsorName: string;
  submittedBy: string;
  plateLettersAr: string;
  plateLettersEn: string;
  plateNumbers: string;
  registrationInfo: string;
  permitNumber: string;
  qrToken: string;
  documentsPdfName: string;
  documentsPdfFileId: string | null;
  vehiclePhotoName: string;
  vehiclePhotoFileId: string | null;
  rejectionReason: string | null;
  reviewedByName: string | null;
  reviewedAt: string | null;
}

export interface NonGrataDTO {
  id: string;
  code: string;
  plateLettersAr: string;
  plateLettersEn: string;
  plateNumbers: string;
  govIdNumber: string;
  fullName: string;
  organization: string;
  reason: string;
  dateFlagged: string;
  createdByName: string | null;
}

export interface GateScanLogDTO {
  id: string;
  query: string;
  verdict: "AUTHORIZED" | "PENDING_OR_REJECTED" | "NOT_FOUND" | "BLACKLISTED";
  matchedAppId: number | null;
  matchedNonGrataCode: string | null;
  matchedPlate: string;
  matchedName: string;
  scannedByName: string;
  scannedAt: string;
  scannedAtIso: string;
}

export interface GateVerdictResponse {
  type: "idle" | "authorized" | "pending-or-rejected" | "not-found" | "blacklisted";
  query: string;
  application?: ApplicationDTO;
  nonGrata?: {
    code?: string;
    plateLettersAr: string;
    plateLettersEn: string;
    plateNumbers: string;
    govIdNumber: string;
    fullName: string;
    organization: string;
    reason: string;
  };
}

export interface ExpirySummaryDTO {
  expiredCount: number;
  expiringSoonCount: number;
}

export interface ApplicationsPageResponse {
  applications: ApplicationDTO[];
  counts: {
    pending: number;
    approved: number;
    all: number;
  };
  expirySummary: ExpirySummaryDTO;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminStatsDTO {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  nonGrata: number;
  orgBreakdown: Array<{ org: string; count: number; pct: number }>;
  uniqueEmployees: Array<{
    govIdNumber: string;
    fullName: string;
    organization: string;
    employeeCardCode: string;
    email: string;
    mobile: string;
    whatsapp: string;
    govIdType: string;
    driversIdNumber: string;
    jobTrade: string;
    employeeNumber: string;
    subcontractor: string;
    thirdPartySponsor: string;
    dateJoined: string;
    reportsTo: string;
    iqamaExpiry: string;
    passportExpiry: string;
    insuranceExpiry: string;
    gender: string;
    nationality: string;
    dateOfBirth: string;
    passportNumber: string;
    language: string;
    safetyInductionDate: string;
    sponsorName: string;
  }>;
}

export const ROLE_LABELS: Record<UserRoleKey, UserRoleLabel> = {
  ADMINISTRATOR: "Administrator",
  GATE_SECURITY: "Gate Security",
  EMPLOYEE: "Employee",
};

export const STATUS_LABELS: Record<ApplicationStatusKey, ApplicationStatusLabel> = {
  PENDING_SECURITY_CLEARANCE: "Pending Security Clearance",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  NON_GRATA: "Non Grata",
};

export function normalizeSearchToken(str: string | null | undefined): string {
  return String(str ?? "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/-/g, "")
    .trim();
}

export function formatDisplayTimestamp(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const datePart = `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  const timePart = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  return `${datePart}, ${timePart}`;
}

export function isDateExpired(dateStr: string | null | undefined): boolean {
  return getExpiryState(dateStr) === "expired";
}

export function getExpiryState(
  dateStr: string | null | undefined
): "expired" | "expiring-soon" | "valid" | "none" {
  if (!dateStr || !dateStr.trim()) return "none";
  const trimmed = dateStr.trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return "none";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (parsed < today) return "expired";
    const in30 = new Date(today);
    in30.setDate(in30.getDate() + 30);
    return parsed <= in30 ? "expiring-soon" : "valid";
  }
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  if (trimmed < todayStr) return "expired";
  const in30 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 30));
  const in30Str = in30.toISOString().slice(0, 10);
  return trimmed <= in30Str ? "expiring-soon" : "valid";
}

export function canRoleAccessTab(role: UserRoleKey, tabId: string): boolean {
  if (role === "ADMINISTRATOR") return true;
  if (role === "GATE_SECURITY") {
    return ["dashboard", "gate", "nongrata"].includes(tabId);
  }
  return ["dashboard", "register"].includes(tabId);
}
