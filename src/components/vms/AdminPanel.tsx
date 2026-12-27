"use client";

import { useEffect, useState } from "react";
import { Download, KeyRound, Plus, Trash2, UserPlus, Users } from "lucide-react";
import type {
  AdminStatsDTO,
  CompanyDTO,
  UserAccountDTO,
  UserRoleKey,
} from "@/lib/types";
import { UnlimitedAssignModal } from "./UnlimitedAssignModal";

interface AdminPanelProps {
  currentUserId: string;
  stats: AdminStatsDTO | null;
  companies: CompanyDTO[];
  onAddCompany: (name: string) => Promise<boolean>;
  onRemoveCompany: (id: string, name: string) => Promise<void>;
  onAssignVehicle: (payload: Record<string, unknown>) => Promise<boolean>;
  onNotify: (msg: string, tone?: "success" | "warning" | "error" | "info") => void;
}

export function AdminPanel({
  currentUserId,
  stats,
  companies,
  onAddCompany,
  onRemoveCompany,
  onAssignVehicle,
  onNotify,
}: AdminPanelProps) {
  const [newCompanyName, setNewCompanyName] = useState("");
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  // User Management state
  const [users, setUsers] = useState<UserAccountDTO[]>([]);
  const [usersRefreshKey, setUsersRefreshKey] = useState(0);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRoleKey>("GATE_SECURITY");
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.users)) {
          setUsers(data.users as UserAccountDTO[]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [usersRefreshKey]);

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

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: newUserName.trim(),
        email: newUserEmail.trim(),
        password: newUserPassword,
        role: newUserRole,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      onNotify(data.error || "Failed to create user account.", "error");
      return;
    }
    onNotify(`Created account for ${newUserName.trim()}.`, "success");
    setNewUserName("");
    setNewUserEmail("");
    setNewUserPassword("");
    setNewUserRole("GATE_SECURITY");
    setShowAddUser(false);
    setUsersRefreshKey((k) => k + 1);
  };

  const handleToggleUser = async (target: UserAccountDTO) => {
    const res = await fetch(`/api/admin/users/${target.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !target.isActive }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      onNotify(data.error || "Failed to update account status.", "error");
      return;
    }
    onNotify(
      `${target.fullName} is now ${!target.isActive ? "Active" : "Disabled"}.`,
      "info"
    );
    setUsersRefreshKey((k) => k + 1);
  };

  const handleResetPassword = async (userId: string) => {
    if (resetPasswordValue.length < 8) {
      onNotify("Password must be at least 8 characters.", "warning");
      return;
    }
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: resetPasswordValue }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      onNotify(data.error || "Failed to reset password.", "error");
      return;
    }
    onNotify("Password reset successfully.", "success");
    setResetUserId(null);
    setResetPasswordValue("");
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

      {/* User Accounts & Access Management */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-[#0F294A]" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">User Accounts &amp; Access</h3>
              <p className="text-xs text-slate-500">
                Create real staff accounts, reset passwords, or disable access before rollout.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAddUser((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F294A] hover:bg-[#1B3B66] text-white text-xs font-semibold transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            Add User
          </button>
        </div>

        {showAddUser && (
          <form
            onSubmit={handleCreateUser}
            className="p-5 bg-[#F8FAFC] border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
          >
            <input
              type="text"
              required
              minLength={2}
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Full Name"
              className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            />
            <input
              type="email"
              required
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              placeholder="Email Address"
              className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newUserPassword}
              onChange={(e) => setNewUserPassword(e.target.value)}
              placeholder="Password (min 8 chars)"
              className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            />
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value as UserRoleKey)}
              className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="GATE_SECURITY">Gate Security</option>
              <option value="EMPLOYEE">Employee</option>
              <option value="ADMINISTRATOR">Administrator</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              Create Account
            </button>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 pl-6 pr-3 whitespace-nowrap">NAME</th>
                <th className="py-3 px-3 whitespace-nowrap">EMAIL</th>
                <th className="py-3 px-3 whitespace-nowrap">ROLE</th>
                <th className="py-3 px-3 whitespace-nowrap">STATUS</th>
                <th className="py-3 pl-3 pr-6 whitespace-nowrap">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.map((u) => {
                const isSelf = u.id === currentUserId;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pl-6 pr-3 font-semibold text-slate-800 whitespace-nowrap">
                      {u.fullName}
                      {isSelf && (
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                          You
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600 whitespace-nowrap">
                      {u.email}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-medium text-[11px]">
                        {u.roleLabel}
                      </span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          u.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {u.isActive ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="py-3 pl-3 pr-6 whitespace-nowrap">
                      {resetUserId === u.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="password"
                            minLength={8}
                            value={resetPasswordValue}
                            onChange={(e) => setResetPasswordValue(e.target.value)}
                            placeholder="New password (8+)"
                            className="px-2 py-1 text-xs border border-slate-300 rounded w-36"
                          />
                          <button
                            type="button"
                            onClick={() => void handleResetPassword(u.id)}
                            className="px-2.5 py-1 rounded bg-[#0F294A] text-white font-semibold"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setResetUserId(null);
                              setResetPasswordValue("");
                            }}
                            className="px-2 py-1 rounded border border-slate-300 text-slate-600"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setResetUserId(u.id);
                              setResetPasswordValue("");
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors"
                          >
                            <KeyRound className="w-3 h-3" />
                            Reset Password
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => void handleToggleUser(u)}
                            className={`px-2.5 py-1 rounded font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${
                              u.isActive
                                ? "bg-red-50 text-red-700 hover:bg-red-100"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {u.isActive ? "Disable" : "Enable"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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
