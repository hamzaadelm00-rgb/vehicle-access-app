"use client";

import { useState } from "react";
import { ChevronRight, Loader2, Lock, Mail, AlertTriangle } from "lucide-react";
import type { SessionUser } from "@/lib/types";

const DEMO_ACCOUNTS = [
  {
    role: "Administrator",
    email: "admin@taawon-vms.sa",
    password: "Admin@1234",
    desc: "Full approvals, company setup, exports & Non Grata controls",
  },
  {
    role: "Gate Security",
    email: "security@taawon-vms.sa",
    password: "Security@1234",
    desc: "Live gate plate search, QR/card scan & Non Grata alerts",
  },
  {
    role: "Employee",
    email: "employee@taawon-vms.sa",
    password: "Employee@1234",
    desc: "Submit vehicle registrations & view application statuses",
  },
];

export function LoginScreen({
  demoMode,
  onSuccess,
}: {
  demoMode: boolean;
  onSuccess: (user: SessionUser) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submitCredentials(targetEmail: string, targetPassword: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.user) {
        setError(data.error || "Invalid email or password.");
        setLoading(false);
        return;
      }
      onSuccess(data.user as SessionUser);
    } catch {
      setError("Network error while signing in. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0F294A] flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-8">
        <div className="flex items-center gap-2.5 mb-2">
          <svg width="16" height="16" viewBox="0 0 16 16" className="text-[#0F294A] shrink-0">
            <polygon points="8,1 15,8 8,15 1,8" fill="currentColor" />
          </svg>
          <span className="text-xl font-bold text-[#0F294A] tracking-tight">
            Ta&apos;awon P3: VMS
          </span>
        </div>
        <p className="text-sm text-slate-500 mb-6">
          Vehicle Access Management System — Sign in with your account credentials.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitCredentials(email, password);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@taawon-vms.sa"
                className="form-input-vms pl-9"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="form-input-vms pl-9"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-[#0F294A] hover:bg-[#1B3B66] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign In
          </button>
        </form>

        {demoMode && (
          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-3">
              Quick Demo Sign-In
            </div>
            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((item) => (
                <button
                  key={item.role}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setEmail(item.email);
                    setPassword(item.password);
                    submitCredentials(item.email, item.password);
                  }}
                  className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-[#0F294A] hover:bg-slate-50 disabled:opacity-60 transition flex items-center justify-between group"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-800 group-hover:text-[#0F294A]">
                      Sign in as {item.role}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0F294A] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
