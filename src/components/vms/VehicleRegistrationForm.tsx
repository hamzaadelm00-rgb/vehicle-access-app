"use client";

import { useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Building2,
  Camera,
  Car,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
  Upload,
  User,
} from "lucide-react";
import type { ApplicationDTO, CompanyDTO } from "@/lib/types";
import { DetailRow } from "./ApplicationDetailModal";
import { QrPassCard } from "./QrPassCard";

interface VehicleRegistrationFormProps {
  companies: CompanyDTO[];
  onCreated: (app: ApplicationDTO) => void;
  onGoToDashboard: () => void;
}

export function VehicleRegistrationForm({
  companies,
  onCreated,
  onGoToDashboard,
}: VehicleRegistrationFormProps) {
  const defaultOrg = companies[0]?.name || "";

  const makeInitialForm = () => ({
    organization: defaultOrg,
    subcontractor: "",
    thirdPartySponsor: "No",
    sponsorName: "",
    jobTrade: "",
    employeeNumber: "",
    employeeCardCode: "",
    reportsTo: "",
    dateJoined: "",
    safetyInductionDate: "",
    fullName: "",
    email: "",
    mobile: "",
    whatsapp: "",
    govIdType: "Iqama",
    govIdNumber: "",
    driversIdNumber: "",
    passportNumber: "",
    nationality: "",
    gender: "Male",
    dateOfBirth: "",
    language: "Arabic / English",
    iqamaExpiry: "",
    passportExpiry: "",
    insuranceExpiry: "",
    plateLettersAr: "",
    plateLettersEn: "",
    plateNumbers: "",
    registrationInfo: "",
  });

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(makeInitialForm);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [submittedRecord, setSubmittedRecord] = useState<ApplicationDTO | null>(null);

  const updateField = (field: keyof ReturnType<typeof makeInitialForm>, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (validationError) setValidationError("");
  };

  const handleNext = () => {
    if (step === 1) {
      if (!form.organization && !defaultOrg) {
        setValidationError("Please select an Organization before continuing.");
        return;
      }
      if (!form.organization && defaultOrg) {
        setForm((prev) => ({ ...prev, organization: defaultOrg }));
      }
      setStep(2);
    } else if (step === 2) {
      if (!form.fullName.trim() || !form.mobile.trim() || !form.govIdNumber.trim()) {
        setValidationError("Full Name, Mobile Number, and Gov ID Number are required.");
        return;
      }
      setStep(3);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.plateNumbers.trim() || (!form.plateLettersEn.trim() && !form.plateLettersAr.trim())) {
      setValidationError(
        "Please enter Plate Numbers and at least English or Arabic Plate Letters."
      );
      return;
    }

    setSubmitting(true);
    setValidationError("");

    try {
      const fd = new FormData();
      Object.entries({
        ...form,
        organization: form.organization || defaultOrg,
      }).forEach(([k, v]) => fd.append(k, v));

      if (pdfFile) fd.append("documentsPdf", pdfFile);
      if (photoFile) fd.append("vehiclePhoto", photoFile);

      const res = await fetch("/api/applications", {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.application) {
        setValidationError(data.error || "Failed to submit vehicle registration.");
        return;
      }
      const created = data.application as ApplicationDTO;
      setSubmittedRecord(created);
      onCreated(created);
    } catch {
      setValidationError("Network error while submitting registration.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(makeInitialForm());
    setPdfFile(null);
    setPhotoFile(null);
    setStep(1);
    setSubmittedRecord(null);
    setValidationError("");
  };

  if (submittedRecord) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm max-w-2xl mx-auto p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Vehicle Registration Submitted</h2>
        <p className="text-sm text-slate-500 mt-1.5">
          Application <strong className="text-[#2563EB]">#{submittedRecord.appId}</strong> has been
          queued for Security Clearance.
        </p>

        <div className="my-6 flex flex-col items-center">
          <QrPassCard value={submittedRecord.qrToken} size={148} />
        </div>

        <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 text-left text-xs space-y-2 max-w-md mx-auto mb-6">
          <DetailRow label="Driver Name" value={submittedRecord.fullName} />
          <DetailRow label="Organization" value={submittedRecord.organization} />
          <DetailRow label="Employee Card" value={submittedRecord.employeeCardCode} mono />
          <DetailRow
            label="Plate Number"
            value={`${submittedRecord.plateLettersEn} ${submittedRecord.plateNumbers}${
              submittedRecord.plateLettersAr ? ` (${submittedRecord.plateLettersAr})` : ""
            }`}
          />
          <DetailRow
            label="Consolidated PDF"
            value={submittedRecord.documentsPdfName || "None uploaded"}
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleReset}
            className="px-5 py-2.5 bg-[#0F294A] hover:bg-[#1B3B66] text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Register Another Vehicle
          </button>
          <button
            onClick={onGoToDashboard}
            className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-semibold rounded-lg transition-colors"
          >
            View in Action Dashboard
          </button>
        </div>
      </div>
    );
  }

  const stepsMeta = [
    { num: 1, title: "Organization & Role", icon: Building2 },
    { num: 2, title: "Employee & ID Details", icon: User },
    { num: 3, title: "Vehicle & Documents", icon: Car },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm max-w-4xl mx-auto overflow-hidden">
      {/* Stepper Header */}
      <div className="px-6 py-5 bg-[#F8FAFC] border-b border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {stepsMeta.map((s) => {
            const Icon = s.icon;
            const active = step === s.num;
            const done = step > s.num;
            return (
              <div
                key={s.num}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors ${
                  active
                    ? "bg-white border-[#0F294A] shadow-sm"
                    : done
                      ? "bg-emerald-50/60 border-emerald-200"
                      : "bg-white/60 border-slate-200 opacity-70"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    active
                      ? "bg-[#0F294A] text-white"
                      : done
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {done ? <Check className="w-4 h-4" /> : s.num}
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    Step {s.num}
                  </div>
                  <div className="text-xs font-semibold text-slate-800 truncate flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    {s.title}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {validationError && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Organization *">
              <select
                value={form.organization || defaultOrg}
                onChange={(e) => updateField("organization", e.target.value)}
                className="form-input-vms"
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Subcontractor Name">
              <input
                type="text"
                value={form.subcontractor}
                onChange={(e) => updateField("subcontractor", e.target.value)}
                placeholder="e.g. Al-Binaa Civil Works"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="3rd-Party Sponsor">
              <select
                value={form.thirdPartySponsor}
                onChange={(e) => updateField("thirdPartySponsor", e.target.value)}
                className="form-input-vms"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </FormField>

            <FormField label="Sponsor Name">
              <input
                type="text"
                value={form.sponsorName}
                onChange={(e) => updateField("sponsorName", e.target.value)}
                placeholder="Sponsor company / entity name"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Job / Trade">
              <input
                type="text"
                value={form.jobTrade}
                onChange={(e) => updateField("jobTrade", e.target.value)}
                placeholder="e.g. Site Engineer, HSE Officer"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Employee # (Optional)">
              <input
                type="text"
                value={form.employeeNumber}
                onChange={(e) => updateField("employeeNumber", e.target.value)}
                placeholder="e.g. SBG-4412"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Employee Card Code (For Gate Scan)">
              <input
                type="text"
                value={form.employeeCardCode}
                onChange={(e) => updateField("employeeCardCode", e.target.value)}
                placeholder="e.g. EMP-1055 (Auto-generated if blank)"
                className="form-input-vms font-mono"
              />
            </FormField>

            <FormField label="Reports To">
              <input
                type="text"
                value={form.reportsTo}
                onChange={(e) => updateField("reportsTo", e.target.value)}
                placeholder="Direct manager / engineer"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Date Joined">
              <input
                type="date"
                value={form.dateJoined}
                onChange={(e) => updateField("dateJoined", e.target.value)}
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Safety Induction Date">
              <input
                type="date"
                value={form.safetyInductionDate}
                onChange={(e) => updateField("safetyInductionDate", e.target.value)}
                className="form-input-vms"
              />
            </FormField>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <FormField label="Full Name *">
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  placeholder="Full legal name as per ID"
                  className="form-input-vms"
                />
              </FormField>
            </div>

            <FormField label="Gender">
              <select
                value={form.gender}
                onChange={(e) => updateField("gender", e.target.value)}
                className="form-input-vms"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </FormField>

            <FormField label="Email Address">
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="name@company.com"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Mobile Number *">
              <input
                type="tel"
                value={form.mobile}
                onChange={(e) => updateField("mobile", e.target.value)}
                placeholder="+966 5X XXX XXXX"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="WhatsApp Number">
              <input
                type="tel"
                value={form.whatsapp}
                onChange={(e) => updateField("whatsapp", e.target.value)}
                placeholder="+966 5X XXX XXXX"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Gov ID Type">
              <select
                value={form.govIdType}
                onChange={(e) => updateField("govIdType", e.target.value)}
                className="form-input-vms"
              >
                <option value="Iqama">Iqama</option>
                <option value="National ID">National ID</option>
              </select>
            </FormField>

            <FormField label="Gov ID Number *">
              <input
                type="text"
                value={form.govIdNumber}
                onChange={(e) => updateField("govIdNumber", e.target.value)}
                placeholder="10-digit ID number"
                className="form-input-vms font-mono"
              />
            </FormField>

            <FormField label="Driver's ID Number">
              <input
                type="text"
                value={form.driversIdNumber}
                onChange={(e) => updateField("driversIdNumber", e.target.value)}
                placeholder="e.g. DL-901283"
                className="form-input-vms font-mono"
              />
            </FormField>

            <FormField label="Passport Number">
              <input
                type="text"
                value={form.passportNumber}
                onChange={(e) => updateField("passportNumber", e.target.value)}
                placeholder="Passport #"
                className="form-input-vms font-mono"
              />
            </FormField>

            <FormField label="Nationality">
              <input
                type="text"
                value={form.nationality}
                onChange={(e) => updateField("nationality", e.target.value)}
                placeholder="e.g. Saudi, Egyptian, Indian"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Date of Birth">
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => updateField("dateOfBirth", e.target.value)}
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Language">
              <input
                type="text"
                value={form.language}
                onChange={(e) => updateField("language", e.target.value)}
                placeholder="Arabic / English"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Iqama Expiry">
              <input
                type="date"
                value={form.iqamaExpiry}
                onChange={(e) => updateField("iqamaExpiry", e.target.value)}
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Passport Expiry">
              <input
                type="date"
                value={form.passportExpiry}
                onChange={(e) => updateField("passportExpiry", e.target.value)}
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Insurance Expiry">
              <input
                type="date"
                value={form.insuranceExpiry}
                onChange={(e) => updateField("insuranceExpiry", e.target.value)}
                className="form-input-vms"
              />
            </FormField>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/70 text-xs text-blue-900">
              <strong>License Plate Standard:</strong> Enter 3 letters (Arabic &amp; English) and
              3–4 digits{" "}
              <span className="font-semibold">
                (According to Vehicle Registration / طبقاً لاستمارة السيارة)
              </span>
              .
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField label="Plate Letters (Arabic - 3 Letters)">
                <input
                  type="text"
                  dir="rtl"
                  maxLength={7}
                  value={form.plateLettersAr}
                  onChange={(e) => updateField("plateLettersAr", e.target.value)}
                  placeholder="أ ب ج"
                  className="form-input-vms text-center text-base font-bold tracking-widest"
                />
              </FormField>

              <FormField label="Plate Letters (English - 3 Letters) *">
                <input
                  type="text"
                  maxLength={3}
                  value={form.plateLettersEn}
                  onChange={(e) => updateField("plateLettersEn", e.target.value.toUpperCase())}
                  placeholder="ABC"
                  className="form-input-vms text-center text-base font-mono font-bold tracking-widest uppercase"
                />
              </FormField>

              <FormField label="Plate Numbers (3-4 Digits) *">
                <input
                  type="text"
                  maxLength={4}
                  value={form.plateNumbers}
                  onChange={(e) =>
                    updateField("plateNumbers", e.target.value.replace(/[^0-9]/g, ""))
                  }
                  placeholder="1234"
                  className="form-input-vms text-center text-base font-mono font-bold tracking-widest"
                />
              </FormField>
            </div>

            <FormField label="Vehicle Registration Info (Istimara — Make, Model, Year, Color)">
              <input
                type="text"
                value={form.registrationInfo}
                onChange={(e) => updateField("registrationInfo", e.target.value)}
                placeholder="e.g. Toyota Hilux 2025 - White (Istimara #IST-44210)"
                className="form-input-vms"
              />
            </FormField>

            {/* Consolidated PDF Dropzone */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Upload All Required Documents (Consolidated PDF)
              </label>
              <label className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-slate-300 hover:border-[#0F294A] rounded-xl bg-[#F8FAFC] hover:bg-blue-50/40 cursor-pointer transition-colors">
                <Upload className="w-7 h-7 text-[#0F294A] mb-2" />
                <span className="text-sm font-semibold text-slate-800">
                  {pdfFile
                    ? pdfFile.name
                    : "Click to Upload Consolidated PDF (Iqama, License, Istimara, Insurance)"}
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  Single .pdf file containing all required vehicle &amp; driver documents (Max 15MB)
                </span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setPdfFile(file);
                    if (validationError) setValidationError("");
                  }}
                />
              </label>
              {pdfFile && (
                <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700">
                  <FileText className="w-3.5 h-3.5" />
                  <span>
                    Attached: {pdfFile.name} ({(pdfFile.size / 1024).toFixed(0)} KB)
                  </span>
                </div>
              )}
            </div>

            {/* Optional Vehicle Photo */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Vehicle Photo <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <div className="flex items-center gap-3 flex-wrap">
                <label className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer inline-flex items-center gap-2">
                  <Camera className="w-4 h-4 text-slate-500" />
                  Choose Vehicle Image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      setPhotoFile(file);
                      if (validationError) setValidationError("");
                    }}
                  />
                </label>
                <span className="text-xs text-slate-500">
                  {photoFile ? `${photoFile.name} (${(photoFile.size / 1024).toFixed(0)} KB)` : "No photo selected (JPG, PNG, WebP — Max 5MB)"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="pt-5 border-t border-slate-200 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setValidationError("");
                setStep((s) => s - 1);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <span className="text-xs text-slate-400">Fields marked with * are required</span>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#0F294A] hover:bg-[#1B3B66] rounded-lg transition-colors"
            >
              Next Step
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg shadow-sm transition-colors"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              {submitting ? "Submitting..." : "Submit Vehicle Registration"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export function FormField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
