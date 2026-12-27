"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  CreditCard,
  Download,
  History,
  Loader2,
  QrCode,
  RotateCw,
  ScanLine,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import {
  isDateExpired,
  type ApplicationDTO,
  type GateScanLogDTO,
  type GateVerdictResponse,
} from "@/lib/types";
import { CameraQrModal } from "./CameraQrModal";
import { getStatusPillClasses } from "./helpers";

interface GateSecurityScannerProps {
  applications: ApplicationDTO[];
  nonGrataCount: number;
}

function getLogVerdictBadge(verdict: GateScanLogDTO["verdict"]): {
  label: string;
  className: string;
} {
  switch (verdict) {
    case "AUTHORIZED":
      return {
        label: "Authorized",
        className: "bg-emerald-50 text-emerald-700 border border-emerald-200",
      };
    case "PENDING_OR_REJECTED":
      return {
        label: "Not Authorized",
        className: "bg-amber-50 text-amber-800 border border-amber-200",
      };
    case "BLACKLISTED":
      return {
        label: "Non Grata",
        className: "bg-rose-950 text-rose-100 border border-rose-900",
      };
    case "NOT_FOUND":
    default:
      return {
        label: "Not Found",
        className: "bg-red-50 text-red-700 border border-red-200",
      };
  }
}

export function GateSecurityScanner({
  applications,
  nonGrataCount,
}: GateSecurityScannerProps) {
  const [query, setQuery] = useState("");
  const [verdict, setVerdict] = useState<GateVerdictResponse>({
    type: "idle",
    query: "",
  });
  const [loading, setLoading] = useState(false);
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);

  const [logs, setLogs] = useState<GateScanLogDTO[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [logsRefreshKey, setLogsRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/gate/logs?limit=15")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.logs)) {
          setLogs(data.logs as GateScanLogDTO[]);
        }
      })
      .finally(() => {
        if (active) setLogsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [logsRefreshKey]);

  const runVerify = useCallback(async (searchText: string, logScan: boolean) => {
    const trimmed = searchText.trim();
    if (!trimmed) {
      setVerdict({ type: "idle", query: "" });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `/api/gate/verify?q=${encodeURIComponent(trimmed)}&log=${logScan ? "true" : "false"}`
      );
      if (res.ok) {
        const data = (await res.json()) as GateVerdictResponse;
        setVerdict(data);
        if (logScan) {
          setLogsRefreshKey((k) => k + 1);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced live search (no log spam while typing)
  useEffect(() => {
    if (!query.trim()) return;
    const timer = setTimeout(() => {
      void runVerify(query, false);
    }, 250);
    return () => clearTimeout(timer);
  }, [query, runVerify]);

  const triggerQuickSearch = (val: string) => {
    setQuery(val);
    void runVerify(val, true);
  };

  const handleCameraDetected = useCallback((value: string) => {
    setCameraModalOpen(false);
    setQuery(value);
    void runVerify(value, true);
  }, [runVerify]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Scanner Search Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Live Gate Verification</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Search by partial plate number, Arabic/English letters, QR token, or Employee Card ID.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setCameraModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shadow-sm"
            >
              <Camera className="w-4 h-4" />
              Start Camera Scan
            </button>
            <button
              type="button"
              onClick={() => setScanModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0F294A] hover:bg-[#1B3B66] text-white text-xs font-semibold transition-colors"
            >
              <QrCode className="w-4 h-4" />
              Simulate QR / Card
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runVerify(query, true);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                const val = e.target.value;
                setQuery(val);
                if (!val.trim()) setVerdict({ type: "idle", query: "" });
              }}
              placeholder="Type e.g. 1234, ABC, أ ب ج, EMP-1007, or scan barcode..."
              className="w-full pl-11 pr-10 py-3.5 rounded-xl border-2 border-slate-200 focus:border-[#0F294A] bg-[#F8FAFC] focus:bg-white text-base font-medium outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setVerdict({ type: "idle", query: "" });
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3.5 rounded-xl bg-[#0F294A] hover:bg-[#1B3B66] disabled:opacity-60 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Verify Entry
          </button>
        </form>

        {/* Quick-Test Sample Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium mr-1">Quick Test:</span>
          <button
            type="button"
            onClick={() => triggerQuickSearch("1234")}
            className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-medium transition-colors"
          >
            Test Authorized: 1234
          </button>
          <button
            type="button"
            onClick={() => triggerQuickSearch("9999")}
            className="px-3 py-1 rounded-full bg-rose-100 text-rose-900 border border-rose-300 hover:bg-rose-200 font-medium transition-colors"
          >
            Test Blacklisted: 9999
          </button>
          <button
            type="button"
            onClick={() => triggerQuickSearch("0000")}
            className="px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 font-medium transition-colors"
          >
            Test Unknown: 0000
          </button>
        </div>
      </div>

      {/* Verdict Cards */}
      {verdict.type === "idle" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-10 text-center text-slate-400">
          <ScanLine className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium text-slate-600">
            Ready at Gate — Scan a QR pass with your camera or enter a plate number.
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Matches live against registered vehicles and {nonGrataCount} active Non Grata records.
          </p>
        </div>
      )}

      {verdict.type === "authorized" && verdict.application && (
        <div className="bg-white rounded-2xl border-2 border-emerald-500 shadow-md overflow-hidden">
          <div className="bg-emerald-600 text-white px-6 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 shrink-0" />
              <div>
                <h3 className="text-xl font-bold tracking-tight">ENTRY AUTHORIZED</h3>
                <p className="text-xs text-emerald-100">
                  Verified Active Permit — Cleared for Site Access
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-mono font-bold shrink-0">
              {verdict.application.permitNumber || `APP #${verdict.application.appId}`}
            </span>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 space-y-4">
              <div className="inline-flex items-center divide-x divide-slate-300 bg-[#F8FAFC] border-2 border-[#0F294A] rounded-xl overflow-hidden">
                <div className="px-5 py-2.5 font-mono text-2xl font-black tracking-widest text-[#0F294A]">
                  {verdict.application.plateLettersEn} {verdict.application.plateNumbers}
                </div>
                <div className="px-5 py-2.5 text-2xl font-bold text-slate-800" dir="rtl">
                  {verdict.application.plateLettersAr || "—"} {verdict.application.plateNumbers}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                    Driver / Owner
                  </div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {verdict.application.fullName}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                    Organization
                  </div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {verdict.application.organization}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                    Employee Card #
                  </div>
                  <div className="font-mono font-semibold text-slate-700 mt-0.5">
                    {verdict.application.employeeCardCode}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                    Vehicle Info
                  </div>
                  <div className="text-xs font-medium text-slate-700 mt-0.5">
                    {verdict.application.registrationInfo || "Verified on file"}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-2.5 text-xs">
              <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Document Compliance
              </div>
              <ExpiryLine label="Iqama" date={verdict.application.iqamaExpiry} />
              <ExpiryLine label="Passport" date={verdict.application.passportExpiry} />
              <ExpiryLine label="Insurance" date={verdict.application.insuranceExpiry} />
            </div>
          </div>
        </div>
      )}

      {verdict.type === "pending-or-rejected" && verdict.application && (
        <div className="bg-white rounded-2xl border-2 border-amber-500 shadow-md overflow-hidden">
          <div className="bg-amber-500 text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 shrink-0" />
              <div>
                <h3 className="text-xl font-bold tracking-tight">
                  NOT YET AUTHORIZED — {verdict.application.status.toUpperCase()}
                </h3>
                <p className="text-xs text-amber-50">
                  Vehicle is registered (#{verdict.application.appId}) but does not hold active
                  approval.
                </p>
              </div>
            </div>
          </div>
          <div className="p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 text-sm">
              <div className="font-bold text-slate-900">{verdict.application.fullName}</div>
              <div className="text-xs text-slate-600">
                {verdict.application.organization} • Plate:{" "}
                <span className="font-mono font-bold">
                  {verdict.application.plateLettersEn} {verdict.application.plateNumbers}
                </span>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusPillClasses(
                verdict.application.status
              )}`}
            >
              {verdict.application.status}
            </span>
          </div>
        </div>
      )}

      {verdict.type === "not-found" && (
        <div className="bg-white rounded-2xl border-2 border-red-500 shadow-md overflow-hidden">
          <div className="bg-red-600 text-white px-6 py-4 flex items-center gap-3">
            <XCircle className="w-8 h-8 shrink-0" />
            <div>
              <h3 className="text-xl font-bold tracking-tight">
                Car Not Found / لم يتم التعرف على السيارة
              </h3>
              <p className="text-xs text-red-100">
                No matching license plate, QR token, or Employee Card found for &quot;{verdict.query}
                &quot;.
              </p>
            </div>
          </div>
          <div className="p-6">
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm font-semibold">
              Inform driver: If you do not register your vehicle data, you will not be allowed entry
              tomorrow.
            </div>
          </div>
        </div>
      )}

      {verdict.type === "blacklisted" && verdict.nonGrata && (
        <div className="bg-rose-950 text-white rounded-2xl border-4 border-red-500 shadow-xl overflow-hidden">
          <div className="bg-red-700 px-6 py-4 flex items-center gap-3">
            <ShieldAlert className="w-9 h-9 text-white shrink-0 animate-pulse" />
            <div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-red-200">
                CRITICAL SECURITY ALERT — NON GRATA
              </div>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight">
                IMMEDIATE ENTRY DENIAL — NOTIFY SECURITY SUPERVISOR
              </h3>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white/10 rounded-xl p-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-rose-300 font-semibold">
                  Flagged Plate
                </div>
                <div className="text-lg font-mono font-bold mt-0.5">
                  {verdict.nonGrata.plateLettersEn} {verdict.nonGrata.plateNumbers}{" "}
                  {verdict.nonGrata.plateLettersAr && (
                    <span className="font-sans font-normal text-rose-200" dir="rtl">
                      ({verdict.nonGrata.plateLettersAr})
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-rose-300 font-semibold">
                  Individual
                </div>
                <div className="text-base font-bold mt-0.5">{verdict.nonGrata.fullName}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-rose-300 font-semibold">
                  Gov ID / Org
                </div>
                <div className="text-sm font-mono mt-0.5">
                  {verdict.nonGrata.govIdNumber || "—"} • {verdict.nonGrata.organization}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-red-900/70 border border-red-400/50 text-sm">
              <span className="font-bold uppercase text-xs tracking-wider text-red-200 block mb-1">
                Ban Reason:
              </span>
              {verdict.nonGrata.reason}
            </div>
          </div>
        </div>
      )}

      {/* Recent Gate Activity Feed */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#0F294A]" />
            <h3 className="text-sm font-bold text-slate-900">Recent Gate Scans</h3>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">
              {logs.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/api/gate/logs?limit=100&format=csv"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </a>
            <button
              type="button"
              onClick={() => {
                setLogsLoading(true);
                setLogsRefreshKey((k) => k + 1);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
            >
              <RotateCw className={`w-3.5 h-3.5 ${logsLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 pl-6 pr-3 whitespace-nowrap">TIME</th>
                <th className="py-3 px-3 whitespace-nowrap">SCANNED QUERY</th>
                <th className="py-3 px-3 whitespace-nowrap">VERDICT</th>
                <th className="py-3 px-3 whitespace-nowrap">MATCHED VEHICLE / PERSON</th>
                <th className="py-3 pl-3 pr-6 whitespace-nowrap">GUARD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {logsLoading && logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Loading recent gate scans...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No gate scans recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const badge = getLogVerdictBadge(log.verdict);
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pl-6 pr-3 text-slate-500 whitespace-nowrap">
                        {log.scannedAt}
                      </td>
                      <td className="py-3 px-3 font-mono font-medium text-slate-700 max-w-[180px] truncate">
                        {log.query}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {log.matchedPlate || log.matchedName ? (
                          <div className="flex items-center gap-2">
                            {log.matchedPlate && (
                              <span className="font-mono font-bold text-[#0F294A]">
                                {log.matchedPlate}
                              </span>
                            )}
                            {log.matchedName && (
                              <span className="text-slate-600">{log.matchedName}</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3 pl-3 pr-6 text-slate-600 whitespace-nowrap">
                        {log.scannedByName}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Camera QR Modal */}
      {cameraModalOpen && (
        <CameraQrModal
          onDetected={handleCameraDetected}
          onClose={() => setCameraModalOpen(false)}
        />
      )}

      {/* Simulated QR / Employee Card Scan Modal */}
      {scanModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setScanModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0F294A] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CreditCard className="w-4 h-4 text-blue-300" />
                Simulate QR Pass or Employee Card Scan
              </div>
              <button
                onClick={() => setScanModalOpen(false)}
                className="text-slate-300 hover:text-white"
                aria-label="Close scan modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto">
              <p className="text-xs text-slate-500">
                Select any pass below to simulate scanning a driver&apos;s QR code or swiping their
                Employee Card at the gate reader:
              </p>
              {applications.slice(0, 8).map((app) => (
                <button
                  key={app.appId}
                  onClick={() => {
                    triggerQuickSearch(app.employeeCardCode);
                    setScanModalOpen(false);
                  }}
                  className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-[#0F294A] hover:bg-slate-50 transition flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{app.fullName}</div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">
                      Card: {app.employeeCardCode} • Plate: {app.plateLettersEn} {app.plateNumbers}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${getStatusPillClasses(
                      app.status
                    )}`}
                  >
                    {app.status === "Pending Security Clearance" ? "Pending" : app.status}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ExpiryLine({ label, date }: { label: string; date: string }) {
  const expired = isDateExpired(date);
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-600">{label}</span>
      <span className={`font-semibold ${expired ? "text-red-600" : "text-emerald-700"}`}>
        {date || "Valid"} {expired ? "(Expired)" : "✓"}
      </span>
    </div>
  );
}
