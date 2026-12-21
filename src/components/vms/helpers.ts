import type { ApplicationStatusLabel } from "@/lib/types";

export function getStatusPillClasses(status: ApplicationStatusLabel | string): string {
  switch (status) {
    case "Pending Security Clearance":
      return "bg-purple-50 text-purple-700 border border-purple-200/70";
    case "Approved":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200/70";
    case "Rejected":
      return "bg-red-50 text-red-700 border border-red-200/70";
    case "Non Grata":
      return "bg-rose-950 text-rose-100 border border-rose-900";
    default:
      return "bg-slate-100 text-slate-700";
  }
}
