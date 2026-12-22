"use client";

import { useState, useRef, useMemo } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileText,
  UploadCloud,
  AlertCircle,
  Printer,
  ArrowLeft,
  Building2,
  Loader2,
  X,
} from "lucide-react";
import {
  ALLOWED_CERTIFICATE_TYPES,
  ALLOWED_PASSPORT_TYPES,
  MAX_CERTIFICATE_SIZE,
  MAX_PASSPORT_SIZE,
  SCHOOL_INFO,
} from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
import type { Branch } from "@/types/database";

interface SubmissionReceipt {
  application_number: string;
  full_name: string;
  branch_name: string;
  branch_code: string;
  submitted_at: string;
}

interface AdmissionFormProps {
  branches: Branch[];
  initialBranchSlug?: string;
  admissionsOpen: boolean;
}

export function AdmissionForm({
  branches,
  initialBranchSlug,
  admissionsOpen,
}: AdmissionFormProps) {
  const validInitial =
    initialBranchSlug === "sani-mai-nagge" || initialBranchSlug === "goran-dutse"
      ? initialBranchSlug
      : "";

  const [branchSlug, setBranchSlug] = useState<string>(validInitial);
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [previousSchool, setPreviousSchool] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");

  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [passportPreview, setPassportPreview] = useState<string | null>(null);

  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [certificatePreview, setCertificatePreview] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  const idempotencyKey = useMemo(() => {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `msmr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }, []);

  const submittedOnceRef = useRef(false);

  const selectedBranch = branches.find((b) => b.slug === branchSlug) ?? null;

  function handlePassportChange(file: File | null) {
    setError(null);
    if (!file) {
      setPassportFile(null);
      if (passportPreview) URL.revokeObjectURL(passportPreview);
      setPassportPreview(null);
      return;
    }
    if (!ALLOWED_PASSPORT_TYPES.includes(file.type)) {
      setError("Passport photograph must be JPG, JPEG, or PNG format.");
      return;
    }
    if (file.size > MAX_PASSPORT_SIZE) {
      setError("Passport photograph must be smaller than 5 MB.");
      return;
    }
    if (passportPreview) URL.revokeObjectURL(passportPreview);
    setPassportFile(file);
    setPassportPreview(URL.createObjectURL(file));
  }

  function handleCertificateChange(file: File | null) {
    setError(null);
    if (!file) {
      setCertificateFile(null);
      if (certificatePreview) URL.revokeObjectURL(certificatePreview);
      setCertificatePreview(null);
      return;
    }
    if (!ALLOWED_CERTIFICATE_TYPES.includes(file.type)) {
      setError("Certificate must be JPG, JPEG, PNG, or PDF format.");
      return;
    }
    if (file.size > MAX_CERTIFICATE_SIZE) {
      setError("Certificate file must be smaller than 10 MB.");
      return;
    }
    if (certificatePreview) URL.revokeObjectURL(certificatePreview);
    setCertificateFile(file);
    if (file.type.startsWith("image/")) {
      setCertificatePreview(URL.createObjectURL(file));
    } else {
      setCertificatePreview(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || submittedOnceRef.current) return;

    setError(null);
    if (!branchSlug) {
      setError("Please select your preferred school branch before submitting.");
      return;
    }
    if (!passportFile) {
      setError("Please upload your passport photograph (JPG, JPEG, or PNG).");
      return;
    }
    if (!certificateFile) {
      setError(
        "Please upload your previous school Qur'an graduation certificate (JPG, JPEG, PNG, or PDF)."
      );
      return;
    }

    setSubmitting(true);
    submittedOnceRef.current = true;

    try {
      const formData = new FormData();
      formData.append("branch_slug", branchSlug);
      formData.append("full_name", fullName.trim());
      formData.append("date_of_birth", dateOfBirth);
      formData.append("previous_school_name", previousSchool.trim());
      formData.append("student_phone", studentPhone.trim());
      formData.append("guardian_phone", guardianPhone.trim());
      formData.append("idempotency_key", idempotencyKey);
      formData.append("passport", passportFile);
      formData.append("certificate", certificateFile);

      const res = await fetch("/api/applications/submit", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        submittedOnceRef.current = false;
        setError(data.error || "Unable to submit your application. Please try again.");
        setSubmitting(false);
        return;
      }

      setReceipt(data.receipt as SubmissionReceipt);
    } catch {
      submittedOnceRef.current = false;
      setError("Network error occurred. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="print-container rounded-3xl border border-emerald-200 bg-white p-8 sm:p-10 shadow-lg max-w-2xl mx-auto">
        <div className="text-center border-b border-emerald-100 pb-6">
          <div className="mx-auto mb-4 h-16 w-16 rounded-full overflow-hidden ring-2 ring-[#c99a2e] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={SCHOOL_INFO.logoPath}
              alt="School Logo"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mb-3">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#063723]">
            Application Confirmation
          </h2>
          <p className="mt-2 text-base font-medium text-emerald-800">
            Your admission application has been submitted successfully.
          </p>
        </div>

        <div className="my-6 rounded-2xl bg-[#fbf6e6] border border-[#c99a2e]/40 p-5 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#7a5a12]">
            Unique Application Number
          </p>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-[#063723] mt-1 tracking-wide">
            {receipt.application_number}
          </p>
          <p className="text-xs text-slate-600 mt-2">
            Please save or print this number. You will need it to check your admission
            status online.
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#f8faf8] rounded-2xl p-5 border border-emerald-900/10">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Applicant Name
            </dt>
            <dd className="font-bold text-[#063723] mt-0.5">{receipt.full_name}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Selected Branch
            </dt>
            <dd className="font-bold text-[#063723] mt-0.5">{receipt.branch_name}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Submitted Date &amp; Time
            </dt>
            <dd className="font-semibold text-slate-800 mt-0.5">
              {formatDateTime(receipt.submitted_at)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Current Status
            </dt>
            <dd className="mt-0.5">
              <span className="inline-flex rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                Pending Review
              </span>
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-3 text-sm font-bold text-white hover:bg-[#063723] transition-colors cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Print / Save Confirmation
          </button>
          <Link
            href={`/status?app=${encodeURIComponent(receipt.application_number)}`}
            className="inline-flex items-center gap-2 rounded-xl border border-[#c99a2e] bg-[#fbf6e6] px-5 py-3 text-sm font-bold text-[#6b4f10] hover:bg-[#f5e7bd] transition-colors"
          >
            Check Application Status
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#063723] px-3 py-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!admissionsOpen) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-10 text-center max-w-xl mx-auto shadow-sm">
        <AlertCircle className="h-12 w-12 text-rose-600 mx-auto mb-3" />
        <h2 className="font-display text-2xl font-bold text-[#063723]">
          Admissions Currently Closed
        </h2>
        <p className="text-sm text-slate-600 mt-2">
          Online admission applications are currently paused. Please check our
          announcements page or contact the school administration for reopening dates.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-3 text-sm font-semibold text-white"
        >
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-emerald-900/12 bg-white p-6 sm:p-10 shadow-sm max-w-3xl mx-auto space-y-8"
    >
      {/* STEP 1: BRANCH SELECTION */}
      <div>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9e7419] mb-2">
          <Building2 className="h-4 w-4" />
          Step 1: Select Preferred Branch
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {branches.map((branch) => {
            const active = branchSlug === branch.slug;
            const closed = !branch.admissions_open;
            return (
              <button
                key={branch.slug}
                type="button"
                disabled={closed}
                onClick={() => {
                  setBranchSlug(branch.slug);
                  setError(null);
                }}
                className={`text-left rounded-2xl border-2 p-4 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  active
                    ? "border-[#0b4f32] bg-[#eaf5ef] shadow-sm"
                    : "border-slate-200 bg-white hover:border-[#c99a2e]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#9e7419]">
                    {branch.is_main ? "Main Branch" : "Second Branch"}
                  </span>
                  <span
                    className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                      active ? "border-[#0b4f32] bg-[#0b4f32]" : "border-slate-300"
                    }`}
                  >
                    {active && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                </div>
                <p className="font-bold text-[#063723] mt-1">{branch.short_name}</p>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                  {closed ? "Admissions closed for this branch" : branch.address}
                </p>
              </button>
            );
          })}
        </div>
        {selectedBranch && (
          <p className="mt-3 text-xs font-semibold text-[#0b4f32]">
            Applying to: {selectedBranch.name} ({selectedBranch.code})
          </p>
        )}
      </div>

      {/* STEP 2: STUDENT DETAILS */}
      <div className="space-y-5 pt-2 border-t border-slate-100">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9e7419]">
          Step 2: Applicant Information
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label
              htmlFor="full_name"
              className="block text-sm font-semibold text-[#0f2419] mb-1.5"
            >
              Full Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="full_name"
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter student's full name"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-[#0b4f32] focus:outline-none focus:ring-2 focus:ring-[#0b4f32]/20"
            />
          </div>

          <div>
            <label
              htmlFor="date_of_birth"
              className="block text-sm font-semibold text-[#0f2419] mb-1.5"
            >
              Date of Birth <span className="text-rose-600">*</span>
            </label>
            <input
              id="date_of_birth"
              type="date"
              required
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-[#0b4f32] focus:outline-none focus:ring-2 focus:ring-[#0b4f32]/20"
            />
          </div>

          <div>
            <label
              htmlFor="previous_school"
              className="block text-sm font-semibold text-[#0f2419] mb-1.5"
            >
              Previous School Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="previous_school"
              type="text"
              required
              minLength={2}
              maxLength={160}
              value={previousSchool}
              onChange={(e) => setPreviousSchool(e.target.value)}
              placeholder="Name of previous Qur'an / Islamic school"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-[#0b4f32] focus:outline-none focus:ring-2 focus:ring-[#0b4f32]/20"
            />
          </div>

          <div>
            <label
              htmlFor="student_phone"
              className="block text-sm font-semibold text-[#0f2419] mb-1.5"
            >
              Student Phone Number <span className="text-rose-600">*</span>
            </label>
            <input
              id="student_phone"
              type="tel"
              required
              value={studentPhone}
              onChange={(e) => setStudentPhone(e.target.value)}
              placeholder="e.g. 08012345678"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-[#0b4f32] focus:outline-none focus:ring-2 focus:ring-[#0b4f32]/20"
            />
          </div>

          <div>
            <label
              htmlFor="guardian_phone"
              className="block text-sm font-semibold text-[#0f2419] mb-1.5"
            >
              Guardian&apos;s Phone Number <span className="text-rose-600">*</span>
            </label>
            <input
              id="guardian_phone"
              type="tel"
              required
              value={guardianPhone}
              onChange={(e) => setGuardianPhone(e.target.value)}
              placeholder="e.g. 08098765432"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-[#0b4f32] focus:outline-none focus:ring-2 focus:ring-[#0b4f32]/20"
            />
          </div>
        </div>
      </div>

      {/* STEP 3: FILE UPLOADS */}
      <div className="space-y-5 pt-2 border-t border-slate-100">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9e7419]">
          Step 3: Required Documents
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Passport upload */}
          <div>
            <label className="block text-sm font-semibold text-[#0f2419] mb-1.5">
              Student Passport Photograph <span className="text-rose-600">*</span>
            </label>
            <p className="text-xs text-slate-500 mb-2">JPG, JPEG, or PNG (Max 5 MB)</p>

            {passportPreview ? (
              <div className="relative rounded-2xl border border-emerald-200 bg-[#f8faf8] p-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={passportPreview}
                  alt="Passport preview"
                  className="h-20 w-16 rounded-lg object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#063723] truncate">
                    {passportFile?.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {passportFile ? `${(passportFile.size / 1024).toFixed(0)} KB` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handlePassportChange(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  aria-label="Remove passport photograph"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-900/20 bg-[#f8faf8] px-4 py-7 text-center cursor-pointer hover:border-[#c99a2e] hover:bg-[#fbf6e6]/40 transition-colors">
                <UploadCloud className="h-8 w-8 text-[#0b4f32] mb-2" />
                <span className="text-xs font-semibold text-[#063723]">
                  Click to upload passport photo
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  className="sr-only"
                  onChange={(e) => handlePassportChange(e.target.files?.[0] ?? null)}
                />
              </label>
            )}
          </div>

          {/* Certificate upload */}
          <div>
            <label className="block text-sm font-semibold text-[#0f2419] mb-1.5">
              Qur&apos;an Graduation Certificate <span className="text-rose-600">*</span>
            </label>
            <p className="text-xs text-slate-500 mb-2">
              JPG, JPEG, PNG, or PDF (Max 10 MB)
            </p>

            {certificateFile ? (
              <div className="relative rounded-2xl border border-emerald-200 bg-[#f8faf8] p-3 flex items-center gap-3">
                {certificatePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={certificatePreview}
                    alt="Certificate preview"
                    className="h-20 w-16 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="h-20 w-16 rounded-lg bg-[#eaf5ef] text-[#0b4f32] flex items-center justify-center shrink-0">
                    <FileText className="h-8 w-8" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#063723] truncate">
                    {certificateFile.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {(certificateFile.size / 1024).toFixed(0)} KB &bull;{" "}
                    {certificateFile.type === "application/pdf" ? "PDF Document" : "Image"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCertificateChange(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  aria-label="Remove certificate"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-900/20 bg-[#f8faf8] px-4 py-7 text-center cursor-pointer hover:border-[#c99a2e] hover:bg-[#fbf6e6]/40 transition-colors">
                <UploadCloud className="h-8 w-8 text-[#0b4f32] mb-2" />
                <span className="text-xs font-semibold text-[#063723]">
                  Click to upload certificate
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,application/pdf"
                  className="sr-only"
                  onChange={(e) => handleCertificateChange(e.target.files?.[0] ?? null)}
                />
              </label>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-start gap-2.5"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-slate-500">
          Your documents are stored securely in a private vault accessible only to
          authorized school administrators.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b4f32] px-7 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#063723] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? "Submitting Application..." : "Submit Admission Application"}
        </button>
      </div>
    </form>
  );
}
