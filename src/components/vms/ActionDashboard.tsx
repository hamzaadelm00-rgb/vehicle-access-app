"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Loader2,
  Lock,
  RotateCw,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import {
  getExpiryState,
  type ApplicationDTO,
  type ApplicationsPageResponse,
  type CompanyDTO,
  type ExpirySummaryDTO,
  type UserRoleKey,
} from "@/lib/types";
import { getStatusPillClasses } from "./helpers";

interface ActionDashboardProps {
  companies: CompanyDTO[];
  userRole: UserRoleKey;
  userRoleLabel: string;
  refreshKey: number;
  onCountsSync?: (counts: { pending: number; approved: number; all: number }) => void;
  onView: (app: ApplicationDTO) => void;
  onApprove: (appId: number) => void;
  onReject: (appId: number) => void;
  onOpenPass: (app: ApplicationDTO) => void;
  onRefresh: () => Promise<void>;
}

type ExpiryFilter = "all" | "expired" | "expiring30";

function getRowExpiryFlag(app: ApplicationDTO): "expired" | "expiring-soon" | null {
  if (app.status === "Rejected" || app.status === "Non Grata") return null;
  const states = [
    getExpiryState(app.iqamaExpiry),
    getExpiryState(app.passportExpiry),
    getExpiryState(app.insuranceExpiry),
  ];
  if (states.includes("expired")) return "expired";
  if (states.includes("expiring-soon")) return "expiring-soon";
  return null;
}

export function ActionDashboard({
  companies,
  userRole,
  userRoleLabel,
  refreshKey,
  onCountsSync,
  onView,
  onApprove,
  onReject,
  onOpenPass,
  onRefresh,
}: ActionDashboardProps) {
  const [filterTab, setFilterTab] = useState<"pending" | "approved" | "all">("pending");
  const [orgFilter, setOrgFilter] = useState("all");
  const [expiryFilter, setExpiryFilter] = useState<ExpiryFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [applications, setApplications] = useState<ApplicationDTO[]>([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, all: 0 });
  const [expirySummary, setExpirySummary] = useState<ExpirySummaryDTO>({
    expiredCount: 0,
    expiringSoonCount: 0,
  });
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setCurrentPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchPage = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        status: filterTab,
        page: String(currentPage),
        limit: String(rowsPerPage),
      });
      if (orgFilter !== "all") params.set("org", orgFilter);
      if (expiryFilter !== "all") params.set("expiry", expiryFilter);
      if (debouncedSearch) params.set("search", debouncedSearch);

      const res = await fetch(`/api/applications?${params.toString()}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error || "Failed to load applications.");
        return;
      }
      const data = (await res.json()) as ApplicationsPageResponse;
      setApplications(data.applications);
      setCounts(data.counts);
      setExpirySummary(data.expirySummary);
      setTotal(data.total);
      setTotalPages(data.totalPages);
      onCountsSync?.(data.counts);
    } catch {
      setError("Network error while loading applications.");
    } finally {
      setLoading(false);
    }
  }, [filterTab, orgFilter, expiryFilter, debouncedSearch, currentPage, rowsPerPage, onCountsSync]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      status: filterTab,
      page: String(currentPage),
      limit: String(rowsPerPage),
    });
    if (orgFilter !== "all") params.set("org", orgFilter);
    if (expiryFilter !== "all") params.set("expiry", expiryFilter);
    if (debouncedSearch) params.set("search", debouncedSearch);

    fetch(`/api/applications?${params.toString()}`)
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          setError(errData.error || "Failed to load applications.");
          return;
        }
        const data = (await res.json()) as ApplicationsPageResponse;
        if (!active) return;
        setError("");
        setApplications(data.applications);
        setCounts(data.counts);
        setExpirySummary(data.expirySummary);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        onCountsSync?.(data.counts);
      })
      .catch(() => {
        if (active) setError("Network error while loading applications.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filterTab, orgFilter, expiryFilter, debouncedSearch, currentPage, rowsPerPage, refreshKey, onCountsSync]);

  const handleRefreshClick = async () => {
    setSpinning(true);
    try {
      await Promise.all([fetchPage(), onRefresh()]);
    } finally {
      setTimeout(() => setSpinning(false), 350);
    }
  };

  const toggleExpiryFilter = (target: "expired" | "expiring30") => {
    setExpiryFilter((prev) => (prev === target ? "all" : target));
    setFilterTab("all");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    orgFilter !== "all" || expiryFilter !== "all" || searchInput.trim().length > 0;

  const clearAllFilters = () => {
    setOrgFilter("all");
    setExpiryFilter("all");
    setSearchInput("");
    setDebouncedSearch("");
    setCurrentPage(1);
  };

  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * rowsPerPage;

  const cardTitle =
    expiryFilter === "expired"
      ? "Applications with Expired Documents"
      : expiryFilter === "expiring30"
        ? "Documents Expiring Within 30 Days"
        : filterTab === "pending"
          ? "Pending Applications"
          : filterTab === "approved"
            ? "Approved Vehicles"
            : "All Vehicle Applications";

  const isAdmin = userRole === "ADMINISTRATOR";

  return (
    <div className="space-y-4">
      {/* 30-Day Compliance Expiry Radar Banner */}
      {(expirySummary.expiredCount > 0 ||
        expirySummary.expiringSoonCount > 0 ||
        expiryFilter !== "all") && (
        <div className="bg-amber-50/90 border border-amber-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong className="font-semibold">30-Day Compliance Expiry Radar:</strong> Active
              vehicle applications with expired or soon-expiring Iqama, Passport, or Insurance.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleExpiryFilter("expired")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                expiryFilter === "expired"
                  ? "bg-red-600 text-white border-red-600 shadow-sm"
                  : "bg-white text-red-700 border-red-200 hover:bg-red-50"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Expired ({expirySummary.expiredCount})
            </button>
            <button
              type="button"
              onClick={() => toggleExpiryFilter("expiring30")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                expiryFilter === "expiring30"
                  ? "bg-amber-600 text-white border-amber-600 shadow-sm"
                  : "bg-white text-amber-800 border-amber-300 hover:bg-amber-100/70"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Expiring &le;30d ({expirySummary.expiringSoonCount})
            </button>
            {expiryFilter !== "all" && (
              <button
                type="button"
                onClick={() => {
                  setExpiryFilter("all");
                  setCurrentPage(1);
                }}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 underline ml-1"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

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
                    setExpiryFilter("all");
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                    filterTab === tab.id && expiryFilter === "all"
                      ? "bg-white text-[#0F294A] shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      filterTab === tab.id && expiryFilter === "all"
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
            <RotateCw
              className={`w-3.5 h-3.5 text-slate-500 ${spinning || loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {/* Search & Organization Filter Toolbar */}
        <div className="px-6 py-3.5 bg-[#F8FAFC] border-b border-slate-100 flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, plate (EN/AR), Gov ID, card #, permit #, or #ID..."
              className="w-full pl-9 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F294A] focus:ring-2 focus:ring-[#0F294A]/10"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setCurrentPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={orgFilter}
              onChange={(e) => {
                setOrgFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-[#0F294A]"
              aria-label="Filter by organization"
            >
              <option value="all">All Organizations</option>
              {companies.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Read-only banner for non-Admin roles */}
        {!isAdmin && (
          <div className="px-6 py-2.5 bg-blue-50/70 border-b border-blue-100 text-xs text-blue-800 flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {userRole === "EMPLOYEE" ? (
                <>
                  Viewing in <strong>{userRoleLabel}</strong> mode — showing only your own submitted
                  vehicle applications.
                </>
              ) : (
                <>
                  Viewing in <strong>{userRoleLabel}</strong> mode. Approval and rejection actions
                  require Administrator privileges.
                </>
              )}
            </span>
          </div>
        )}

        {error && (
          <div className="px-6 py-3 bg-red-50 border-b border-red-100 text-xs text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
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
              {loading && applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading vehicle applications...
                    </span>
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                    No vehicle applications match your current filters.
                  </td>
                </tr>
              ) : (
                applications.map((app) => {
                  const expiryFlag = getRowExpiryFlag(app);
                  return (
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
                        <div className="inline-flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium ${getStatusPillClasses(
                              app.status
                            )}`}
                          >
                            {app.status}
                          </span>
                          {expiryFlag === "expired" && (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-700 border border-red-200"
                              title="One or more compliance documents have expired"
                            >
                              Expired
                            </span>
                          )}
                          {expiryFlag === "expiring-soon" && (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-300"
                              title="One or more compliance documents expire within 30 days"
                            >
                              &le;30d
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 pl-3 pr-6 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => onView(app)}
                            className="px-3 py-1.5 rounded-md text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                          >
                            View
                          </button>
                          {app.status === "Approved" && (
                            <button
                              type="button"
                              onClick={() => onOpenPass(app)}
                              className="px-3 py-1.5 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
                            >
                              Pass
                            </button>
                          )}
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
                  );
                })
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
              disabled={safePage <= 1 || loading}
              className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              &lsaquo; Prev
            </button>
            <span className="text-slate-600">
              Showing{" "}
              <strong className="font-semibold text-slate-800">
                {total === 0 ? 0 : startIdx + 1}–
                {Math.min(startIdx + rowsPerPage, total)}
              </strong>{" "}
              of <strong className="font-semibold text-slate-800">{total}</strong>
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages || loading}
              className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next &rsaquo;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
