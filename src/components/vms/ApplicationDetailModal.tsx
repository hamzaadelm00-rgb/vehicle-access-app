"use client";

import { useState } from "react";
import { ExternalLink, FileText, Printer, X } from "lucide-react";
import { isDateExpired, type ApplicationDTO, type UserRoleKey } from "@/lib/types";
import { getStatusPillClasses } from "./helpers";
import { QrPassCard } from "./QrPassCard";

interface ApplicationDetailModalProps {
  app: ApplicationDTO;
  userRole: UserRoleKey;
  onClose: () => void;
  onApprove: (appId: number, permitNumber: string) => void;
  onReject: (appId: number) => void;
  onUpdatePermit: (appId: number, permitNumber: string) => void;
  onOpenPass?: (app: ApplicationDTO) => void;
}

export function ApplicationDetailModal({
  app,
  userRole,
  onClose,
  onApprove,
  onReject,
  onUpdatePermit,
  onOpenPass,
}: ApplicationDetailModalProps) {
  const [permitInput, setPermitInput] = useState(app.permitNumber || "");
  const isAdmin = userRole === "ADMINISTRATOR";

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#0F294A] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-base font-bold">Application #{app.appId}</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getStatusPillClasses(
                  app.status
                )}`}
              >
                {app.status}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">Submitted {app.submittedAt}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Rejection Reason Banner */}
          {app.status === "Rejected" && app.rejectionReason && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900">
              <div className="font-bold uppercase tracking-wider text-[10px] text-red-700 mb-1">
                Rejection Reason
              </div>
              <div className="font-medium">{app.rejectionReason}</div>
            </div>
          )}

          {/* Decision Audit Trail */}
          {app.reviewedByName && (
            <div className="px-4 py-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
              Last decision ({app.status}): reviewed by{" "}
              <strong className="text-slate-800">{app.reviewedByName}</strong>
              {app.reviewedAt ? ` • ${app.reviewedAt}` : ""}
            </div>
          )}

          {/* Plate + QR + Permit */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center bg-[#F8FAFC] p-5 rounded-xl border border-slate-200">
            <div className="md:col-span-2 space-y-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                  Registered Plate (English / Arabic)
                </div>
                <div className="mt-1.5 inline-flex items-center divide-x divide-slate-300 bg-white border-2 border-[#0F294A] rounded-lg overflow-hidden shadow-sm">
                  <div className="px-4 py-2 font-mono text-lg font-extrabold tracking-widest text-[#0F294A]">
                    {app.plateLettersEn} {app.plateNumbers}
                  </div>
                  <div className="px-4 py-2 text-lg font-bold text-slate-800" dir="rtl">
                    {app.plateLettersAr || "—"} {app.plateNumbers}
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Registration (Istimara):</span>{" "}
                {app.registrationInfo || "Not specified"}
              </div>

              <div className="pt-1">
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                  Assigned Permit Number
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={permitInput}
                    onChange={(e) => setPermitInput(e.target.value)}
                    disabled={!isAdmin}
                    placeholder="e.g. VMS-2026-0092"
                    className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                  {isAdmin && (
                    <button
                      onClick={() => onUpdatePermit(app.appId, permitInput)}
                      className="px-3 py-1.5 text-xs font-semibold bg-[#0F294A] hover:bg-[#1B3B66] text-white rounded-lg transition-colors"
                    >
                      Save Permit
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <QrPassCard value={app.qrToken} size={118} />
            </div>
          </div>

          {/* Metadata Grids */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F294A] border-b border-slate-200 pb-1.5">
                Employee &amp; Identification
              </h3>
              <DetailRow label="Full Name" value={app.fullName} />
              <DetailRow label="Employee Card Code" value={app.employeeCardCode} mono />
              <DetailRow label="Employee #" value={app.employeeNumber || "—"} />
              <DetailRow label="Gov ID" value={`${app.govIdType}: ${app.govIdNumber}`} />
              <DetailRow label="Driver's ID" value={app.driversIdNumber || "—"} />
              <DetailRow label="Passport #" value={app.passportNumber || "—"} />
              <DetailRow
                label="Nationality / Gender"
                value={`${app.nationality || "—"} / ${app.gender || "—"}`}
              />
              <DetailRow
                label="Mobile / WhatsApp"
                value={`${app.mobile} / ${app.whatsapp || "—"}`}
              />
              <DetailRow label="Email" value={app.email || "—"} />
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F294A] border-b border-slate-200 pb-1.5">
                Organization &amp; Compliance Expiries
              </h3>
              <DetailRow label="Organization" value={app.organization} />
              <DetailRow label="Subcontractor" value={app.subcontractor || "—"} />
              <DetailRow
                label="3rd-Party Sponsor"
                value={`${app.thirdPartySponsor} (${app.sponsorName || "—"})`}
              />
              <DetailRow label="Job / Trade" value={app.jobTrade || "—"} />
              <DetailRow label="Reports To" value={app.reportsTo || "—"} />
              <DetailRow label="Safety Induction" value={app.safetyInductionDate || "—"} />
              <DetailRow
                label="Iqama Expiry"
                value={app.iqamaExpiry || "—"}
                alert={isDateExpired(app.iqamaExpiry)}
              />
              <DetailRow
                label="Passport Expiry"
                value={app.passportExpiry || "—"}
                alert={isDateExpired(app.passportExpiry)}
              />
              <DetailRow
                label="Insurance Expiry"
                value={app.insuranceExpiry || "—"}
                alert={isDateExpired(app.insuranceExpiry)}
              />
            </div>
          </div>

          {/* Attachments */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-blue-50/70 border border-blue-200/70">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-white border border-blue-200 flex items-center justify-center text-red-600 shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900">
                    Consolidated Compliance Packet (PDF)
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">
                    {app.documentsPdfName || "Consolidated_Vehicle_Docs.pdf"}
                    {app.vehiclePhotoName ? ` • Photo: ${app.vehiclePhotoName}` : ""}
                  </div>
                </div>
              </div>
              {app.documentsPdfFileId ? (
                <a
                  href={`/api/files/${app.documentsPdfFileId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F294A] hover:bg-[#1B3B66] text-white text-[11px] font-semibold transition-colors"
                >
                  View / Download PDF
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="px-3 py-1 rounded-full bg-white border border-blue-200 text-[11px] font-semibold text-blue-700">
                  Verified PDF Attachment
                </span>
              )}
            </div>

            {app.vehiclePhotoFileId && (
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center gap-4">
                <a
                  href={`/api/files/${app.vehiclePhotoFileId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block shrink-0"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/files/${app.vehiclePhotoFileId}`}
                    alt={app.vehiclePhotoName || "Vehicle photo"}
                    className="w-28 h-20 object-cover rounded-lg border border-slate-200 hover:opacity-90 transition"
                  />
                </a>
                <div className="text-xs min-w-0">
                  <div className="font-semibold text-slate-800">Uploaded Vehicle Photo</div>
                  <div className="text-slate-500 truncate mt-0.5">{app.vehiclePhotoName}</div>
                  <a
                    href={`/api/files/${app.vehiclePhotoFileId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-medium mt-1"
                  >
                    Open full size
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-300 rounded-lg bg-white"
            >
              Close
            </button>
            {app.status === "Approved" && onOpenPass && (
              <button
                type="button"
                onClick={() => onOpenPass(app)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F294A] bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                View / Print Pass
              </button>
            )}
          </div>
          {isAdmin && app.status !== "Non Grata" && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onReject(app.appId)}
                disabled={app.status === "Rejected"}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 disabled:opacity-40"
              >
                Reject Application
              </button>
              <button
                onClick={() => onApprove(app.appId, permitInput)}
                disabled={app.status === "Approved"}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40"
              >
                Approve &amp; Issue Permit
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function DetailRow({
  label,
  value,
  mono = false,
  alert = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  alert?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-xs">
      <span className="text-slate-500 shrink-0">{label}</span>
      <span
        className={`text-right font-medium truncate ${
          alert ? "text-red-600 font-bold" : "text-slate-800"
        } ${mono ? "font-mono" : ""}`}
      >
        {value} {alert ? "(Expired)" : ""}
      </span>
    </div>
  );
}
