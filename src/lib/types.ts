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
  if (!dateStr) return false;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return target < today;
}

export function canRoleAccessTab(role: UserRoleKey, tabId: string): boolean {
  if (role === "ADMINISTRATOR") return true;
  if (role === "GATE_SECURITY") {
    return ["dashboard", "gate", "nongrata"].includes(tabId);
  }
  return ["dashboard", "register"].includes(tabId);
}
