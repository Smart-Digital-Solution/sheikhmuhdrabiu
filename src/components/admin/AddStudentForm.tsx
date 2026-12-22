"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, UserPlus } from "lucide-react";
import type { Branch } from "@/types/database";

interface AddStudentFormProps {
  branches: Branch[];
  fixedBranchId?: string | null;
  redirectTo: string;
}

export function AddStudentForm({
  branches,
  fixedBranchId,
  redirectTo,
}: AddStudentFormProps) {
  const router = useRouter();
  const [branchId, setBranchId] = useState(
    fixedBranchId || branches[0]?.id || ""
  );
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [previousSchool, setPreviousSchool] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [status, setStatus] = useState("accepted");
  const [notes, setNotes] = useState("");
  const [passport, setPassport] = useState<File | null>(null);
  const [certificate, setCertificate] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("branch_id", branchId);
      fd.append("full_name", fullName);
      fd.append("date_of_birth", dateOfBirth);
      fd.append("previous_school_name", previousSchool);
      fd.append("student_phone", studentPhone);
      fd.append("guardian_phone", guardianPhone);
      fd.append("admission_status", status);
      fd.append("notes", notes);
      if (passport) fd.append("passport", passport);
      if (certificate) fd.append("certificate", certificate);

      const res = await fetch("/api/admin/students", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add student.");
        setLoading(false);
        return;
      }

      setSuccess(
        `Student added successfully with ID ${data.student?.student_id}.`
      );
      setTimeout(() => {
        router.push(redirectTo);
        router.refresh();
      }, 900);
    } catch {
      setError("Network error while saving student.");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-emerald-900/10 bg-white p-6 sm:p-8 shadow-sm max-w-3xl space-y-5"
    >
      <div className="flex items-center gap-2 text-[#063723] font-display text-xl font-bold pb-3 border-b border-slate-100">
        <UserPlus className="h-5 w-5 text-[#0b4f32]" />
        Register New Student Record
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        {!fixedBranchId && (
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Assign Branch *</label>
            <select
              required
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="sm:col-span-2">
          <label className="block font-semibold mb-1">Full Name *</label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Student's full name"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Date of Birth *</label>
          <input
            type="date"
            required
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Admission Status *</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white"
          >
            <option value="accepted">Accepted</option>
            <option value="pending">Pending</option>
            <option value="declined">Declined</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block font-semibold mb-1">Previous School Name *</label>
          <input
            required
            value={previousSchool}
            onChange={(e) => setPreviousSchool(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Student Phone *</label>
          <input
            type="tel"
            required
            value={studentPhone}
            onChange={(e) => setStudentPhone(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Guardian Phone *</label>
          <input
            type="tel"
            required
            value={guardianPhone}
            onChange={(e) => setGuardianPhone(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">
            Passport Photo (Optional)
          </label>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            onChange={(e) => setPassport(e.target.files?.[0] ?? null)}
            className="w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#eaf5ef] file:px-3 file:py-2 file:font-semibold file:text-[#0b4f32]"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">
            Graduation Certificate (Optional)
          </label>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,application/pdf"
            onChange={(e) => setCertificate(e.target.files?.[0] ?? null)}
            className="w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#fbf6e6] file:px-3 file:py-2 file:font-semibold file:text-[#7a5a12]"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block font-semibold mb-1">Notes (Optional)</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-6 py-3 text-sm font-bold text-white hover:bg-[#063723] disabled:opacity-60 cursor-pointer"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Save Student Record
        </button>
      </div>
    </form>
  );
}
