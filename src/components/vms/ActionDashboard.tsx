"use client";

import { useMemo, useState } from "react";
import { Lock, RotateCw } from "lucide-react";
import type { ApplicationDTO, UserRoleKey } from "@/lib/types";
import { getStatusPillClasses } from "./helpers";

interface ActionDashboardProps {
  applications: ApplicationDTO[];
  userRole: UserRoleKey;
  userRoleLabel: string;
  onView: (app: ApplicationDTO) => void;
  onApprove: (appId: number) => void;
  onReject: (appId: number) => void;
  onRefresh: () => Promise<void>;
}

export function ActionDashboard({
  applications,
  userRole,
  userRoleLabel,
  onView,
  onApprove,
  onReject,
  onRefresh,
}: ActionDashboardProps) {
  const [filterTab, setFilterTab] = useState<"pending" | "approved" | "all">("pending");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [spinning, setSpinning] = useState(false);

  const counts = useMemo(
    () => ({
      pending: applications.filter((a) => a.status === "Pending Security Clearance").length,
      approved: applications.filter((a) => a.status === "Approved").length,
      all: applications.length,
    }),
    [applications]
  );

  const filteredApps = useMemo(() => {
    if (filterTab === "pending") {
      return applications.filter((a) => a.status === "Pending Security Clearance");
    }
    if (filterTab === "approved") {
      return applications.filter((a) => a.status === "Approved");
    }
    return applications;
  }, [applications, filterTab]);

  const totalPages = Math.max(1, Math.ceil(filteredApps.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * rowsPerPage;
  const paginatedApps = filteredApps.slice(startIdx, startIdx + rowsPerPage);

  const handleRefreshClick = async () => {
    setSpinning(true);
    try {
      await onRefresh();
    } finally {
      setTimeout(() => setSpinning(false), 350);
    }
  };

  const cardTitle =
    filterTab === "pending"
      ? "Pending Applications"
      : filterTab === "approved"
        ? "Approved Vehicles"
        : "All Vehicle Applications";

  const isAdmin = userRole === "ADMINISTRATOR";

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Card Header */}
      <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-[17px] font-semibold text-slate-900">{cardTitle}</h2>

          <div className="inline-flex items-center bg-slate-100 rounded-lg p-0.5 text-xs">
            {(
              [
                { id: "pending", label: "Pending", count: counts.pending },
                { id: "approved", label: "Approved", count: counts.approved },
                { id: "all", label: "All", count: counts.all },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setFilterTab(tab.id);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                  filterTab === tab.id
                    ? "bg-white text-[#0F294A] shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    filterTab === tab.id
                      ? "bg-[#0F294A]/10 text-[#0F294A]"
                      : "bg-slate-200/80 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleRefreshClick}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
        >
          <RotateCw className={`w-3.5 h-3.5 text-slate-500 ${spinning ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Read-only banner for non-Admin roles */}
      {!isAdmin && (
        <div className="px-6 py-2.5 bg-blue-50/70 border-b border-blue-100 text-xs text-blue-800 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>
            Viewing in <strong>{userRoleLabel}</strong> mode. Approval and rejection actions require
            Administrator privileges.
          </span>
        </div>
      )}

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 pl-6 pr-3 whitespace-nowrap">APP ID</th>
              <th className="py-3.5 px-3 whitespace-nowrap">DATE SUBMITTED</th>
              <th className="py-3.5 px-3 whitespace-nowrap">FULL NAME</th>
              <th className="py-3.5 px-3 whitespace-nowrap">ORGANIZATION</th>
              <th className="py-3.5 px-3 whitespace-nowrap">PLATE NO.</th>
              <th className="py-3.5 px-3 whitespace-nowrap">CURRENT STATUS</th>
              <th className="py-3.5 pl-3 pr-6 whitespace-nowrap">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[13px]">
            {paginatedApps.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                  No vehicle applications found in this category.
                </td>
              </tr>
            ) : (
              paginatedApps.map((app) => (
                <tr key={app.appId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 pl-6 pr-3 whitespace-nowrap">
                    <button
                      onClick={() => onView(app)}
                      className="text-[#2563EB] hover:text-blue-800 font-semibold hover:underline"
                    >
                      #{app.appId}
                    </button>
                  </td>
                  <td className="py-3.5 px-3 text-slate-500 whitespace-nowrap text-xs">
                    {app.submittedAt}
                  </td>
                  <td className="py-3.5 px-3 font-medium text-slate-800 whitespace-nowrap">
                    {app.fullName}
                  </td>
                  <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                    {app.organization}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-xs font-mono font-semibold text-slate-700">
                      <span>
                        {app.plateLettersEn} {app.plateNumbers}
                      </span>
                      {app.plateLettersAr && (
                        <span className="text-slate-400 font-sans font-normal" dir="rtl">
                          ({app.plateLettersAr})
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium ${getStatusPillClasses(
                        app.status
                      )}`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-6 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => onView(app)}
                        className="px-3 py-1.5 rounded-md text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                      >
                        View
                      </button>
                      <button
                        onClick={() => onApprove(app.appId)}
                        disabled={
                          !isAdmin ||
                          app.status === "Approved" ||
                          app.status === "Non Grata"
                        }
                        className="px-3 py-1.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-600 hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => onReject(app.appId)}
                        disabled={
                          !isAdmin ||
                          app.status === "Rejected" ||
                          app.status === "Non Grata"
                        }
                        className="px-3 py-1.5 rounded-md text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      <div className="px-6 py-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="uppercase tracking-wider text-[11px] font-medium text-slate-500">
            ROWS PER PAGE
          </span>
          <select
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border border-slate-200 rounded-md px-2 py-1 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
            className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            &lsaquo; Prev
          </button>
          <span className="text-slate-600">
            Showing{" "}
            <strong className="font-semibold text-slate-800">
              {filteredApps.length === 0 ? 0 : startIdx + 1}–
              {Math.min(startIdx + rowsPerPage, filteredApps.length)}
            </strong>{" "}
            of <strong className="font-semibold text-slate-800">{filteredApps.length}</strong>
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
            className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next &rsaquo;
          </button>
        </div>
      </div>
    </div>
  );
}
