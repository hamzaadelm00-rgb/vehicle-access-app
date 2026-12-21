"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { NonGrataDTO, UserRoleKey } from "@/lib/types";

interface NonGrataPanelProps {
  nonGrataList: NonGrataDTO[];
  userRole: UserRoleKey;
  onAddBan: (payload: {
    plateLettersAr: string;
    plateLettersEn: string;
    plateNumbers: string;
    govIdNumber: string;
    fullName: string;
    reason: string;
  }) => Promise<boolean>;
  onLiftBan: (id: string, code: string) => Promise<void>;
}

export function NonGrataPanel({
  nonGrataList,
  userRole,
  onAddBan,
  onLiftBan,
}: NonGrataPanelProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [plateLettersAr, setPlateLettersAr] = useState("");
  const [plateLettersEn, setPlateLettersEn] = useState("");
  const [plateNumbers, setPlateNumbers] = useState("");
  const [govIdNumber, setGovIdNumber] = useState("");
  const [fullName, setFullName] = useState("");
  const [reason, setReason] = useState("");

  const isAdmin = userRole === "ADMINISTRATOR";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!plateNumbers.trim() && !govIdNumber.trim()) || !reason.trim()) return;
    const ok = await onAddBan({
      plateLettersAr,
      plateLettersEn,
      plateNumbers,
      govIdNumber,
      fullName,
      reason,
    });
    if (ok) {
      setPlateLettersAr("");
      setPlateLettersEn("");
      setPlateNumbers("");
      setGovIdNumber("");
      setFullName("");
      setReason("");
      setShowAddForm(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold text-slate-900">
              Flagged Vehicles &amp; Personnel (Non Grata)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Any plate or Gov ID listed here triggers an immediate Critical Blacklist Alert at Gate
              Security.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add to Non Grata
            </button>
          )}
        </div>

        {showAddForm && isAdmin && (
          <form
            onSubmit={handleSubmit}
            className="p-6 bg-rose-50/60 border-b border-rose-200 space-y-4"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-rose-900">
              Flag New Plate or Gov ID
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                dir="rtl"
                value={plateLettersAr}
                onChange={(e) => setPlateLettersAr(e.target.value)}
                placeholder="AR Letters (أ ب ج)"
                className="px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg"
              />
              <input
                type="text"
                maxLength={3}
                value={plateLettersEn}
                onChange={(e) => setPlateLettersEn(e.target.value.toUpperCase())}
                placeholder="EN Letters (e.g. XYZ)"
                className="px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg font-mono uppercase"
              />
              <input
                type="text"
                maxLength={4}
                value={plateNumbers}
                onChange={(e) => setPlateNumbers(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="Plate Numbers (e.g. 5544)"
                className="px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg font-mono"
              />
              <input
                type="text"
                value={govIdNumber}
                onChange={(e) => setGovIdNumber(e.target.value)}
                placeholder="Gov ID / Iqama #"
                className="px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg font-mono"
              />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Individual Name (Optional)"
                className="px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ban Reason (required — displayed to Gate Security on scan)..."
                className="flex-1 px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg"
                >
                  Confirm Blacklist
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 pl-6 pr-3">ID</th>
                <th className="py-3.5 px-3">PLATE / GOV ID</th>
                <th className="py-3.5 px-3">INDIVIDUAL</th>
                <th className="py-3.5 px-3">BAN REASON</th>
                <th className="py-3.5 px-3">DATE FLAGGED</th>
                <th className="py-3.5 pl-3 pr-6">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {nonGrataList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 text-sm">
                    No active Non Grata entries.
                  </td>
                </tr>
              ) : (
                nonGrataList.map((entry) => (
                  <tr key={entry.id} className="hover:bg-rose-50/30 transition-colors">
                    <td className="py-3.5 pl-6 pr-3 font-mono font-bold text-rose-800 text-xs">
                      {entry.code}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900 text-xs">
                        {entry.plateLettersEn} {entry.plateNumbers}{" "}
                        {entry.plateLettersAr && (
                          <span className="font-sans text-slate-500 font-normal" dir="rtl">
                            ({entry.plateLettersAr})
                          </span>
                        )}
                      </div>
                      {entry.govIdNumber && (
                        <div className="text-[11px] text-slate-500 font-mono">
                          ID: {entry.govIdNumber}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-800 whitespace-nowrap">
                      {entry.fullName}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-600 max-w-md">{entry.reason}</td>
                    <td className="py-3.5 px-3 text-xs text-slate-500 whitespace-nowrap">
                      {entry.dateFlagged}
                    </td>
                    <td className="py-3.5 pl-3 pr-6 whitespace-nowrap">
                      <button
                        onClick={() => onLiftBan(entry.id, entry.code)}
                        disabled={!isAdmin}
                        className="px-3 py-1.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        Lift Ban
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
