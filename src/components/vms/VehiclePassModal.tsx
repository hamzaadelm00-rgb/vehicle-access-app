"use client";

import { AlertTriangle, Printer, ShieldCheck, X } from "lucide-react";
import { isDateExpired, type ApplicationDTO } from "@/lib/types";
import { QrPassCard } from "./QrPassCard";

interface VehiclePassModalProps {
  app: ApplicationDTO;
  onClose: () => void;
}

function getEarliestExpiry(app: ApplicationDTO): string {
  const candidates = [app.iqamaExpiry, app.passportExpiry, app.insuranceExpiry]
    .map((d) => (d || "").trim().slice(0, 10))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort();
  return candidates[0] || "";
}

export function VehiclePassModal({ app, onClose }: VehiclePassModalProps) {
  const isApproved = app.status === "Approved";
  const validUntil = getEarliestExpiry(app);
  const validUntilExpired = isDateExpired(validUntil);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Controls (hidden on print) */}
        <div className="print:hidden px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Digital &amp; Printable Vehicle Pass
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-md"
            aria-label="Close pass preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto">
          {!isApproved ? (
            <div className="p-6 rounded-xl bg-amber-50 border border-amber-200 text-center space-y-2">
              <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
              <h3 className="text-sm font-bold text-amber-950">Pass Not Available</h3>
              <p className="text-xs text-amber-900">
                Only <strong>Approved</strong> vehicles can generate an official Vehicle Access
                Pass. Current status: <strong>{app.status}</strong>.
              </p>
            </div>
          ) : (
            <div
              id="vms-printable-pass"
              className="rounded-2xl border-2 border-[#0F294A] bg-white overflow-hidden shadow-md"
            >
              {/* Branded Navy Header */}
              <div className="bg-[#0F294A] text-white px-6 py-5 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <svg width="14" height="14" viewBox="0 0 16 16" className="text-white shrink-0">
                      <polygon points="8,1 15,8 8,15 1,8" fill="currentColor" />
                    </svg>
                    <span className="text-base font-bold tracking-tight">TA&apos;AWON P3: VMS</span>
                  </div>
                  <div className="text-[11px] tracking-widest uppercase text-slate-300 font-semibold mt-1">
                    Authorized Vehicle Access Pass
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-3 h-3" />
                    Active Permit
                  </span>
                  <div className="font-mono text-sm font-extrabold text-white mt-1.5">
                    {app.permitNumber || `APP #${app.appId}`}
                  </div>
                </div>
              </div>

              {/* Pass Body */}
              <div className="p-6 space-y-5">
                {/* Bilingual License Plate */}
                <div className="flex justify-center">
                  <div className="inline-flex items-center divide-x-2 divide-[#0F294A]/20 bg-[#F8FAFC] border-2 border-[#0F294A] rounded-xl overflow-hidden shadow-sm">
                    <div className="px-5 py-2.5 font-mono text-2xl font-black tracking-widest text-[#0F294A]">
                      {app.plateLettersEn} {app.plateNumbers}
                    </div>
                    <div className="px-5 py-2.5 text-2xl font-bold text-slate-900" dir="rtl">
                      {app.plateLettersAr || "—"} {app.plateNumbers}
                    </div>
                  </div>
                </div>

                {/* Scannable QR Code */}
                <div className="flex justify-center">
                  <QrPassCard value={app.qrToken} size={168} />
                </div>

                {/* Structured Details Grid */}
                <div className="grid grid-cols-2 gap-x-5 gap-y-3 bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 text-xs">
                  <div className="col-span-2">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                      Driver / Permit Holder
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">{app.fullName}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                      Organization
                    </div>
                    <div className="font-semibold text-slate-800 mt-0.5">
                      {app.organization}
                      {app.subcontractor ? ` (${app.subcontractor})` : ""}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                      Employee Card #
                    </div>
                    <div className="font-mono font-bold text-slate-800 mt-0.5">
                      {app.employeeCardCode}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                      Vehicle Details (Istimara)
                    </div>
                    <div className="font-medium text-slate-700 mt-0.5">
                      {app.registrationInfo || "Registered Site Vehicle"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                      Application ID
                    </div>
                    <div className="font-mono font-semibold text-slate-700 mt-0.5">
                      #{app.appId}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                      Valid Until (Earliest Expiry)
                    </div>
                    <div
                      className={`font-mono font-bold mt-0.5 ${
                        validUntilExpired ? "text-red-600" : "text-emerald-700"
                      }`}
                    >
                      {validUntil || "Verified"}
                      {validUntilExpired ? " (Expired)" : ""}
                    </div>
                  </div>
                </div>
              </div>

              {/* Pass Footer */}
              <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-center text-[11px] text-slate-500">
                Display on windshield or present digitally at site security gates. Scan QR to verify
                live status.
              </div>
            </div>
          )}
        </div>

        {/* Non-printable Action Footer */}
        <div className="print:hidden px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-300 rounded-lg bg-white"
          >
            Close
          </button>
          {isApproved && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-[#0F294A] hover:bg-[#1B3B66] rounded-lg shadow-sm transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print / Save as PDF
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
