"use client";

import { useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import type { AdminStatsDTO, CompanyDTO } from "@/lib/types";
import { UnlimitedAssignModal } from "./UnlimitedAssignModal";

interface AdminPanelProps {
  stats: AdminStatsDTO | null;
  companies: CompanyDTO[];
  onAddCompany: (name: string) => Promise<boolean>;
  onRemoveCompany: (id: string, name: string) => Promise<void>;
  onAssignVehicle: (payload: Record<string, unknown>) => Promise<boolean>;
  onNotify: (msg: string, tone?: "success" | "warning" | "error" | "info") => void;
}

export function AdminPanel({
  stats,
  companies,
  onAddCompany,
  onRemoveCompany,
  onAssignVehicle,
  onNotify,
}: AdminPanelProps) {
  const [newCompanyName, setNewCompanyName] = useState("");
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  const handleDownload = (format: "xlsx" | "csv") => {
    const link = document.createElement("a");
    link.href = `/api/admin/export?format=${format}`;
    link.download = `Taawon_P3_VMS_Export_${new Date().toISOString().split("T")[0]}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onNotify(
      format === "xlsx"
        ? "Downloading 34-column Excel (.xlsx) report."
        : "Downloading 34-column UTF-8 CSV report.",
      "success"
    );
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Vehicles" value={stats?.total ?? 0} accent="border-l-[#0F294A]" />
        <KpiCard label="Approved" value={stats?.approved ?? 0} accent="border-l-emerald-500" />
        <KpiCard
          label="Pending Clearance"
          value={stats?.pending ?? 0}
          accent="border-l-purple-500"
        />
        <KpiCard label="Non Grata" value={stats?.nonGrata ?? 0} accent="border-l-rose-700" />
      </div>

      {/* Action Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Administrative Operations</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Assign additional vehicles to existing staff or export the full compliance register.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setAssignModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F294A] hover:bg-[#1B3B66] text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Assign Additional Vehicle
          </button>
          <button
            onClick={() => handleDownload("xlsx")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Excel (.xlsx)
          </button>
          <button
            onClick={() => handleDownload("csv")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV (.csv)
          </button>
        </div>
      </div>

      {/* Breakdown Chart + Companies Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Vehicles per Organization</h3>
          <div className="space-y-3.5">
            {(stats?.orgBreakdown ?? []).map((item) => (
              <div key={item.org}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700">{item.org}</span>
                  <span className="font-bold text-[#0F294A]">{item.count}</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0F294A] rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(item.count > 0 ? 8 : 0, item.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col">
          <h3 className="text-sm font-bold text-slate-900 mb-1">
            Dynamic Organizations Management
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Changes update the Vehicle Registration Form dropdown immediately.
          </p>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newCompanyName.trim()) return;
              const ok = await onAddCompany(newCompanyName.trim());
              if (ok) setNewCompanyName("");
            }}
            className="flex gap-2 mb-4"
          >
            <input
              type="text"
              value={newCompanyName}
              onChange={(e) => setNewCompanyName(e.target.value)}
              placeholder="Add new organization / contractor..."
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F294A]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F294A] hover:bg-[#1B3B66] text-white text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </form>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {companies.map((comp) => (
              <div
                key={comp.id}
                className="px-3.5 py-2.5 flex items-center justify-between text-xs bg-white hover:bg-slate-50"
              >
                <span className="font-medium text-slate-800">{comp.name}</span>
                <button
                  onClick={() => onRemoveCompany(comp.id, comp.name)}
                  className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
                  title={`Remove ${comp.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {assignModalOpen && (
        <UnlimitedAssignModal
          employees={stats?.uniqueEmployees ?? []}
          onClose={() => setAssignModalOpen(false)}
          onAssign={onAssignVehicle}
        />
      )}
    </div>
  );
}

function KpiCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 border-l-4 ${accent} shadow-sm p-5`}>
      <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">
        {label}
      </div>
      <div className="text-3xl font-extrabold text-slate-900 mt-1">{value}</div>
    </div>
  );
}
