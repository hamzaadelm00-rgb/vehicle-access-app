"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Ban,
  Camera,
  Car,
  CheckCircle2,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  ScanLine,
  Settings,
  ShieldAlert,
  X,
} from "lucide-react";
import {
  canRoleAccessTab,
  type AdminStatsDTO,
  type ApplicationDTO,
  type CompanyDTO,
  type NonGrataDTO,
  type SessionUser,
} from "@/lib/types";
import { ActionDashboard } from "./ActionDashboard";
import { AdminPanel } from "./AdminPanel";
import { ApplicationDetailModal } from "./ApplicationDetailModal";
import { GateSecurityScanner } from "./GateSecurityScanner";
import { LoginScreen } from "./LoginScreen";
import { NonGrataPanel } from "./NonGrataPanel";
import { RejectReasonModal } from "./RejectReasonModal";
import { VehiclePassModal } from "./VehiclePassModal";
import { VehicleRegistrationForm } from "./VehicleRegistrationForm";

type TabId = "dashboard" | "register" | "gate" | "admin" | "nongrata";
type ToastTone = "success" | "warning" | "error" | "info";

const PAGE_HEADER_META: Record<TabId, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Action Dashboard",
    subtitle: "Review and manage pending vehicle clearances and workflow approvals.",
  },
  register: {
    title: "Vehicle Registration Form",
    subtitle:
      "Register authorized personnel vehicles and upload consolidated compliance documents.",
  },
  gate: {
    title: "Gate Security Scanner",
    subtitle:
      "Verify license plates, QR passes, and employee cards in real time at site entry gates.",
  },
  admin: {
    title: "Admin Control Center",
    subtitle:
      "Monitor fleet allocations, manage organizations, assign vehicles, and export audit reports.",
  },
  nongrata: {
    title: "Non Grata Registry",
    subtitle:
      "Manage site-banned vehicles and individuals flagged for immediate entry denial.",
  },
};

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: typeof LayoutGrid }> = [
  { id: "dashboard", label: "Action Dashboard", icon: LayoutGrid },
  { id: "register", label: "Vehicle Registration Form", icon: Car },
  { id: "gate", label: "Gate Security Scanner", icon: ScanLine },
  { id: "admin", label: "Admin", icon: Settings },
  { id: "nongrata", label: "Non Grata", icon: Ban },
];

export function VmsShell({
  initialUser,
  demoMode,
}: {
  initialUser: SessionUser | null;
  demoMode: boolean;
}) {
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    if (!initialUser) return "dashboard";
    if (initialUser.role === "GATE_SECURITY") return "gate";
    if (initialUser.role === "EMPLOYEE") return "register";
    return "dashboard";
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [sampleApps, setSampleApps] = useState<ApplicationDTO[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [companies, setCompanies] = useState<CompanyDTO[]>([]);
  const [nonGrataList, setNonGrataList] = useState<NonGrataDTO[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStatsDTO | null>(null);
  const [selectedApp, setSelectedApp] = useState<ApplicationDTO | null>(null);
  const [passApp, setPassApp] = useState<ApplicationDTO | null>(null);
  const [rejectTargetAppId, setRejectTargetAppId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: ToastTone; id: number } | null>(null);

  const showToast = useCallback((message: string, tone: ToastTone = "success") => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadAllData = useCallback(async (currentUser: SessionUser) => {
    const reqs: Promise<void>[] = [];

    reqs.push(
      fetch("/api/applications?limit=8")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.applications) setSampleApps(d.applications);
          if (typeof d?.counts?.all === "number") setTotalCount(d.counts.all);
        })
    );

    reqs.push(
      fetch("/api/companies")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.companies) setCompanies(d.companies);
        })
    );

    if (currentUser.role === "ADMINISTRATOR" || currentUser.role === "GATE_SECURITY") {
      reqs.push(
        fetch("/api/non-grata")
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d?.entries) setNonGrataList(d.entries);
          })
      );
    }

    if (currentUser.role === "ADMINISTRATOR") {
      reqs.push(
        fetch("/api/admin/stats")
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d && typeof d.total === "number") setAdminStats(d);
          })
      );
    }

    await Promise.all(reqs);
  }, []);

  useEffect(() => {
    if (user) {
      void loadAllData(user);
    }
  }, [user, loadAllData]);

  const handleSignIn = (signedInUser: SessionUser) => {
    setUser(signedInUser);
    setActiveTab(
      signedInUser.role === "GATE_SECURITY"
        ? "gate"
        : signedInUser.role === "EMPLOYEE"
          ? "register"
          : "dashboard"
    );
    showToast(`Signed in as ${signedInUser.roleLabel}`, "info");
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setSampleApps([]);
    setTotalCount(0);
    setCompanies([]);
    setNonGrataList([]);
    setAdminStats(null);
    setSelectedApp(null);
    setPassApp(null);
    setRejectTargetAppId(null);
  };

  const refreshData = async (silent = false) => {
    if (!user) return;
    await loadAllData(user);
    setRefreshKey((k) => k + 1);
    if (!silent) showToast("Application list synchronized.", "info");
  };

  const handleCountsSync = useCallback(
    (counts: { pending: number; approved: number; all: number }) => {
      setTotalCount(counts.all);
    },
    []
  );

  const handleApprove = async (appId: number, customPermit?: string) => {
    const res = await fetch(`/api/applications/${appId}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ permitNumber: customPermit }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.error || "Failed to approve application.", "error");
      return;
    }
    const updated = data.application as ApplicationDTO;
    setSampleApps((prev) => prev.map((a) => (a.appId === appId ? updated : a)));
    if (selectedApp?.appId === appId) setSelectedApp(updated);
    setRefreshKey((k) => k + 1);
    showToast(`Application #${appId} approved and synced with Gate Security.`, "success");
    if (user?.role === "ADMINISTRATOR") {
      fetch("/api/admin/stats")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setAdminStats(d));
    }
  };

  const handleReject = async (appId: number, reason?: string) => {
    const res = await fetch(`/api/applications/${appId}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: reason || "" }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.error || "Failed to reject application.", "error");
      return;
    }
    const updated = data.application as ApplicationDTO;
    setSampleApps((prev) => prev.map((a) => (a.appId === appId ? updated : a)));
    if (selectedApp?.appId === appId) setSelectedApp(updated);
    setRefreshKey((k) => k + 1);
    showToast(`Application #${appId} marked as Rejected.`, "warning");
    if (user?.role === "ADMINISTRATOR") {
      fetch("/api/admin/stats")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setAdminStats(d));
    }
  };

  const handleUpdatePermit = async (appId: number, permitNumber: string) => {
    const res = await fetch(`/api/applications/${appId}/permit`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ permitNumber }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.error || "Failed to update permit number.", "error");
      return;
    }
    const updated = data.application as ApplicationDTO;
    setSampleApps((prev) => prev.map((a) => (a.appId === appId ? updated : a)));
    if (selectedApp?.appId === appId) setSelectedApp(updated);
    setRefreshKey((k) => k + 1);
    showToast(`Permit number updated for #${appId}.`, "success");
  };

  const handleAddCompany = async (name: string): Promise<boolean> => {
    const res = await fetch("/api/companies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.error || "Failed to add organization.", "warning");
      return false;
    }
    setCompanies((prev) => [...prev, data.company as CompanyDTO]);
    showToast(`Added "${name}" to active organizations.`, "success");
    await refreshData(true);
    return true;
  };

  const handleRemoveCompany = async (id: string, name: string) => {
    const res = await fetch(`/api/companies/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.error || "Failed to remove organization.", "warning");
      return;
    }
    setCompanies((prev) => prev.filter((c) => c.id !== id));
    showToast(`Removed "${name}" from organization dropdown.`, "info");
    await refreshData(true);
  };

  const handleAssignVehicle = async (payload: Record<string, unknown>): Promise<boolean> => {
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.error || "Failed to assign vehicle.", "error");
      return false;
    }
    const created = data.application as ApplicationDTO;
    showToast(`Vehicle #${created.appId} assigned and Approved immediately.`, "success");
    await refreshData(true);
    return true;
  };

  const handleAddBan = async (payload: {
    plateLettersAr: string;
    plateLettersEn: string;
    plateNumbers: string;
    govIdNumber: string;
    fullName: string;
    reason: string;
  }): Promise<boolean> => {
    const res = await fetch("/api/non-grata", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.error || "Failed to add Non Grata entry.", "error");
      return false;
    }
    showToast(
      `Added ${payload.plateNumbers || payload.govIdNumber} to Non Grata blacklist.`,
      "error"
    );
    await refreshData(true);
    return true;
  };

  const handleLiftBan = async (id: string, code: string) => {
    const res = await fetch(`/api/non-grata/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.error || "Failed to lift ban.", "error");
      return;
    }
    showToast(`Ban ${code} lifted. Record returned to Pending review.`, "info");
    await refreshData(true);
  };

  if (!user) {
    return <LoginScreen demoMode={demoMode} onSuccess={handleSignIn} />;
  }

  const currentMeta = PAGE_HEADER_META[activeTab];
  const allowedCurrent = canRoleAccessTab(user.role, activeTab);

  return (
    <div className="min-h-screen flex bg-[#F4F6F9] font-sans text-slate-800">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 shrink-0 bg-[#0F294A] text-white flex flex-col transition-transform duration-200 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="px-5 pt-5 pb-6 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 16 16" className="text-white shrink-0">
                <polygon points="8,1 15,8 8,15 1,8" fill="currentColor" />
              </svg>
              <span className="text-[17px] font-bold tracking-tight text-white leading-none">
                Ta&apos;awon P3: VMS
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 pl-0.5 font-normal">
              Vehicle Management System
            </p>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const allowed = canRoleAccessTab(user.role, item.id);
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-5 py-3 text-sm transition-colors text-left ${
                  isActive
                    ? "bg-[#1B3B66] text-white font-semibold"
                    : "text-[#94A3B8] hover:text-white hover:bg-[#1B3B66]/40 font-normal"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-[17px] h-[17px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {!allowed && <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
              </button>
            );
          })}

          <div
            className="w-full flex items-center gap-3 px-5 py-3 text-sm text-[#94A3B8]/40 cursor-not-allowed select-none"
            aria-disabled="true"
          >
            <Camera className="w-[17px] h-[17px] shrink-0" />
            <span className="truncate">Plate OCR Scanner (Coming Soon)</span>
          </div>
        </nav>

        <div className="p-4 border-t border-white/10 text-[11px] text-slate-400">
          <div className="flex items-center justify-between">
            <span>Database Sync</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Live ({totalCount})
            </span>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-[#0F294A] text-white px-5 sm:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden mt-1 p-1.5 rounded-md bg-white/10 text-white hover:bg-white/20"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-[22px] font-bold tracking-tight text-white leading-tight">
                {currentMeta.title}
              </h1>
              <p className="text-xs sm:text-[13px] text-slate-300 mt-1">{currentMeta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 pl-1">
            <div className="text-right leading-tight">
              <div className="text-[13px] font-semibold text-white">{user.fullName}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{user.roleLabel}</div>
            </div>
            <button
              onClick={handleSignOut}
              className="px-3 py-1.5 text-xs font-medium text-slate-200 border border-slate-500/60 rounded-md hover:bg-white/10 transition-colors inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5 hidden sm:inline" />
              Sign out
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 overflow-x-hidden">
          {!allowedCurrent ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-10 max-w-xl mx-auto text-center mt-6">
              <div className="w-14 h-14 rounded-full bg-slate-100 text-[#0F294A] flex items-center justify-center mx-auto mb-4">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Access Restricted by RBAC</h2>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Your signed-in role (
                <span className="font-semibold text-slate-700">{user.roleLabel}</span>) does not
                have permission to access{" "}
                <span className="font-semibold text-slate-700">{currentMeta.title}</span>.
              </p>
              <button
                onClick={handleSignOut}
                className="mt-6 px-4 py-2 bg-[#0F294A] hover:bg-[#1B3B66] text-white text-sm font-medium rounded-lg transition-colors"
              >
                Sign out to switch account
              </button>
            </div>
          ) : (
            <>
              {activeTab === "dashboard" && (
                <ActionDashboard
                  companies={companies}
                  userRole={user.role}
                  userRoleLabel={user.roleLabel}
                  refreshKey={refreshKey}
                  onCountsSync={handleCountsSync}
                  onView={(app) => setSelectedApp(app)}
                  onApprove={(id) => void handleApprove(id)}
                  onReject={(id) => setRejectTargetAppId(id)}
                  onOpenPass={(app) => setPassApp(app)}
                  onRefresh={() => refreshData(false)}
                />
              )}

              {activeTab === "register" && (
                <VehicleRegistrationForm
                  companies={companies}
                  onCreated={(created) => {
                    showToast(
                      `Application #${created.appId} submitted for security clearance.`,
                      "success"
                    );
                    void refreshData(true);
                  }}
                  onGoToDashboard={() => setActiveTab("dashboard")}
                />
              )}

              {activeTab === "gate" && (
                <GateSecurityScanner
                  applications={sampleApps}
                  nonGrataCount={nonGrataList.length}
                />
              )}

              {activeTab === "admin" && (
                <AdminPanel
                  currentUserId={user.id}
                  stats={adminStats}
                  companies={companies}
                  onAddCompany={handleAddCompany}
                  onRemoveCompany={handleRemoveCompany}
                  onAssignVehicle={handleAssignVehicle}
                  onNotify={showToast}
                />
              )}

              {activeTab === "nongrata" && (
                <NonGrataPanel
                  nonGrataList={nonGrataList}
                  userRole={user.role}
                  onAddBan={handleAddBan}
                  onLiftBan={handleLiftBan}
                />
              )}
            </>
          )}
        </main>
      </div>

      {selectedApp && (
        <ApplicationDetailModal
          key={`${selectedApp.appId}-${selectedApp.permitNumber}`}
          app={selectedApp}
          userRole={user.role}
          onClose={() => setSelectedApp(null)}
          onApprove={(id, permit) => void handleApprove(id, permit)}
          onReject={(id) => setRejectTargetAppId(id)}
          onUpdatePermit={(id, permit) => void handleUpdatePermit(id, permit)}
          onOpenPass={(app) => setPassApp(app)}
        />
      )}

      {passApp && (
        <VehiclePassModal app={passApp} onClose={() => setPassApp(null)} />
      )}

      {rejectTargetAppId !== null && (
        <RejectReasonModal
          appId={rejectTargetAppId}
          onClose={() => setRejectTargetAppId(null)}
          onConfirm={(id, reason) => handleReject(id, reason)}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-fade-in">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2.5 ${
              toast.tone === "error"
                ? "bg-red-950 text-red-50 border-red-800"
                : toast.tone === "warning"
                  ? "bg-amber-50 text-amber-900 border-amber-200"
                  : toast.tone === "info"
                    ? "bg-[#0F294A] text-white border-slate-700"
                    : "bg-emerald-950 text-emerald-50 border-emerald-800"
            }`}
          >
            {toast.tone === "error" ? (
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            ) : toast.tone === "warning" ? (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
