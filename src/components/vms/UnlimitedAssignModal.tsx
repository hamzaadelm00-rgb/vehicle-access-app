"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";
import type { AdminStatsDTO } from "@/lib/types";
import { FormField } from "./VehicleRegistrationForm";

interface UnlimitedAssignModalProps {
  employees: AdminStatsDTO["uniqueEmployees"];
  onClose: () => void;
  onAssign: (payload: Record<string, unknown>) => Promise<boolean>;
}

export function UnlimitedAssignModal({
  employees,
  onClose,
  onAssign,
}: UnlimitedAssignModalProps) {
  const [selectedGovId, setSelectedGovId] = useState(employees[0]?.govIdNumber || "");
  const [plateLettersAr, setPlateLettersAr] = useState("");
  const [plateLettersEn, setPlateLettersEn] = useState("");
  const [plateNumbers, setPlateNumbers] = useState("");
  const [registrationInfo, setRegistrationInfo] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((item) => item.govIdNumber === selectedGovId);
    if (!emp || !plateNumbers.trim() || !plateLettersEn.trim()) return;

    setSaving(true);
    try {
      const ok = await onAssign({
        ...emp,
        plateLettersAr: plateLettersAr.trim(),
        plateLettersEn: plateLettersEn.toUpperCase().trim(),
        plateNumbers: plateNumbers.trim(),
        registrationInfo: registrationInfo.trim() || "Admin-Assigned Secondary Vehicle",
        autoApprove: true,
      });
      if (ok) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0F294A] text-white px-5 py-4 flex items-center justify-between">
          <div className="font-bold text-sm">Assign Additional Vehicle (Instant Approval)</div>
          <button onClick={onClose} className="text-slate-300 hover:text-white" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <FormField label="Select Existing Employee">
            <select
              value={selectedGovId}
              onChange={(e) => setSelectedGovId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              {employees.map((emp) => (
                <option key={emp.govIdNumber} value={emp.govIdNumber}>
                  {emp.fullName} — {emp.organization} ({emp.employeeCardCode})
                </option>
              ))}
            </select>
          </FormField>

          <div className="grid grid-cols-3 gap-2.5">
            <FormField label="AR Letters">
              <input
                type="text"
                dir="rtl"
                value={plateLettersAr}
                onChange={(e) => setPlateLettersAr(e.target.value)}
                placeholder="ب س م"
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg text-center font-bold"
              />
            </FormField>
            <FormField label="EN Letters *">
              <input
                type="text"
                required
                maxLength={3}
                value={plateLettersEn}
                onChange={(e) => setPlateLettersEn(e.target.value.toUpperCase())}
                placeholder="BSM"
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg text-center font-mono font-bold uppercase"
              />
            </FormField>
            <FormField label="Numbers *">
              <input
                type="text"
                required
                maxLength={4}
                value={plateNumbers}
                onChange={(e) => setPlateNumbers(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="5050"
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg text-center font-mono font-bold"
              />
            </FormField>
          </div>

          <FormField label="Vehicle Details (Make / Model / Color)">
            <input
              type="text"
              value={registrationInfo}
              onChange={(e) => setRegistrationInfo(e.target.value)}
              placeholder="e.g. Toyota Fortuner 2025 - Grey"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </FormField>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 border border-slate-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || employees.length === 0}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg inline-flex items-center gap-1.5"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Assign &amp; Approve
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
