"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  Search,
  X,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { formatDate, formatDateTime, statusBadgeClasses } from "@/lib/utils";
import type { AdmissionApplication, AdmissionStatus, Branch } from "@/types/database";

interface ApplicationsManagerProps {
  initialApplications: AdmissionApplication[];
  branches: Branch[];
  isSuperAdmin: boolean;
  initialStatusFilter?: string;
}

export function ApplicationsManager({
  initialApplications,
  branches,
  isSuperAdmin,
  initialStatusFilter = "all",
}: ApplicationsManagerProps) {
  const [applications, setApplications] =
    useState<AdmissionApplication[]>(initialApplications);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [branchFilter, setBranchFilter] = useState("all");

  const [selected, setSelected] = useState<AdmissionApplication | null>(null);
  const [passportUrl, setPassportUrl] = useState<string | null>(null);
  const [certUrl, setCertUrl] = useState<string | null>(null);
  const [loadingFiles, setLoadingFiles] = useState(false);

  const [decisionNote, setDecisionNote] = useState("");
  const [deciding, setDeciding] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filtered = applications.filter((app) => {
    if (statusFilter !== "all" && app.status !== statusFilter) return false;
    if (isSuperAdmin && branchFilter !== "all" && app.branch_id !== branchFilter)
      return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        app.full_name.toLowerCase().includes(q) ||
        app.application_number.toLowerCase().includes(q) ||
        app.guardian_phone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  async function openReview(app: AdmissionApplication) {
    setSelected(app);
    setDecisionNote(app.decision_note ?? "");
    setPassportUrl(null);
    setCertUrl(null);
    setLoadingFiles(true);

    try {
      const [pRes, cRes] = await Promise.all([
        fetch(
          `/api/admin/files/signed-url?bucket=student-passports&path=${encodeURIComponent(
            app.passport_path
          )}`
        ),
        fetch(
          `/api/admin/files/signed-url?bucket=student-certificates&path=${encodeURIComponent(
            app.certificate_path
          )}`
        ),
      ]);
      if (pRes.ok) {
        const pd = await pRes.json();
        setPassportUrl(pd.signedUrl);
      }
      if (cRes.ok) {
        const cd = await cRes.json();
        setCertUrl(cd.signedUrl);
      }
    } finally {
      setLoadingFiles(false);
    }
  }

  async function handleDecision(appId: string, decision: AdmissionStatus) {
    setDeciding(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/applications/${appId}/decide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, note: decisionNote.trim() || null }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({
          type: "error",
          text: data.error || "Could not update application status.",
        });
        return;
      }

      setApplications((prev) =>
        prev.map((a) =>
          a.id === appId
            ? {
                ...a,
                status: decision,
                decision_note: decisionNote.trim() || null,
                decided_at: new Date().toISOString(),
              }
            : a
        )
      );
      setSelected((prev) =>
        prev && prev.id === appId
          ? {
              ...prev,
              status: decision,
              decision_note: decisionNote.trim() || null,
            }
          : prev
      );
      setMessage({
        type: "success",
        text:
          decision === "accepted"
            ? `Application accepted and added to permanent student database (${data.result?.student_id ?? ""}).`
            : `Application marked as ${decision}.`,
      });
    } catch {
      setMessage({ type: "error", text: "Network error while saving decision." });
    } finally {
      setDeciding(false);
    }
  }

  return (
    <div className="space-y-5">
      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Filter bar */}
      <div className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, application number, or phone..."
            className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-[#0b4f32] focus:outline-none focus:ring-2 focus:ring-[#0b4f32]/20"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-[#0b4f32] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="declined">Declined</option>
        </select>
        {isSuperAdmin && (
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-[#0b4f32] focus:outline-none"
          >
            <option value="all">Both Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.short_name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-emerald-900/10 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f4f7f5] text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5">Application No.</th>
                <th className="px-4 py-3.5">Applicant Name</th>
                {isSuperAdmin && <th className="px-4 py-3.5">Branch</th>}
                <th className="px-4 py-3.5">Guardian Phone</th>
                <th className="px-4 py-3.5">Submitted</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={isSuperAdmin ? 7 : 6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No admission applications match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-[#f8faf8]">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#063723]">
                      {app.application_number}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {app.full_name}
                    </td>
                    {isSuperAdmin && (
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {app.branch?.short_name ?? "—"}
                      </td>
                    )}
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {app.guardian_phone}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {formatDate(app.submitted_at)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${statusBadgeClasses(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openReview(app)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b4f32] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#063723] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-[#c99a2e]/40 overflow-hidden my-8">
            <div className="flex items-center justify-between bg-[#063723] px-6 py-4 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#e7c976]">
                  Admission Application Review
                </p>
                <h2 className="font-display text-xl font-bold">
                  {selected.application_number}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 hover:bg-white/10 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Passport Photograph
                  </p>
                  {loadingFiles ? (
                    <div className="h-44 rounded-2xl bg-slate-100 flex items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin text-[#0b4f32]" />
                    </div>
                  ) : passportUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={passportUrl}
                      alt={selected.full_name}
                      className="w-full h-48 object-cover rounded-2xl border border-slate-200"
                    />
                  ) : (
                    <div className="h-44 rounded-2xl bg-slate-100 flex items-center justify-center text-xs text-slate-500">
                      Preview unavailable
                    </div>
                  )}

                  {certUrl && (
                    <a
                      href={certUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#c99a2e] bg-[#fbf6e6] px-3 py-2.5 text-xs font-bold text-[#6b4f10] hover:bg-[#f5e7bd]"
                    >
                      <FileText className="h-4 w-4" />
                      Open Qur&apos;an Certificate
                    </a>
                  )}
                </div>

                <dl className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl bg-[#f8faf8] p-3.5">
                    <dt className="text-xs text-slate-500">Full Name</dt>
                    <dd className="font-bold text-[#063723] mt-0.5">
                      {selected.full_name}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f8faf8] p-3.5">
                    <dt className="text-xs text-slate-500">Branch</dt>
                    <dd className="font-bold text-[#063723] mt-0.5">
                      {selected.branch?.name ?? "—"}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f8faf8] p-3.5">
                    <dt className="text-xs text-slate-500">Date of Birth</dt>
                    <dd className="font-semibold text-slate-800 mt-0.5">
                      {formatDate(selected.date_of_birth)}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f8faf8] p-3.5">
                    <dt className="text-xs text-slate-500">Previous School</dt>
                    <dd className="font-semibold text-slate-800 mt-0.5">
                      {selected.previous_school_name}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f8faf8] p-3.5">
                    <dt className="text-xs text-slate-500">Student Phone</dt>
                    <dd className="font-semibold text-slate-800 mt-0.5">
                      {selected.student_phone}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f8faf8] p-3.5">
                    <dt className="text-xs text-slate-500">Guardian Phone</dt>
                    <dd className="font-semibold text-slate-800 mt-0.5">
                      {selected.guardian_phone}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f8faf8] p-3.5">
                    <dt className="text-xs text-slate-500">Submitted At</dt>
                    <dd className="font-semibold text-slate-800 mt-0.5">
                      {formatDateTime(selected.submitted_at)}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f8faf8] p-3.5">
                    <dt className="text-xs text-slate-500">Current Status</dt>
                    <dd className="mt-1">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${statusBadgeClasses(
                          selected.status
                        )}`}
                      >
                        {selected.status}
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Decision Note (Optional — shown on public status check)
                </label>
                <textarea
                  rows={2}
                  value={decisionNote}
                  onChange={(e) => setDecisionNote(e.target.value)}
                  placeholder="e.g. Congratulations! Please come for screening on the scheduled date."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0b4f32] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  disabled={deciding}
                  onClick={() => handleDecision(selected.id, "declined")}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-5 py-2.5 text-sm font-bold text-rose-800 hover:bg-rose-100 disabled:opacity-60 cursor-pointer"
                >
                  <XCircle className="h-4 w-4" />
                  Decline
                </button>
                <button
                  type="button"
                  disabled={deciding}
                  onClick={() => handleDecision(selected.id, "accepted")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#063723] disabled:opacity-60 cursor-pointer"
                >
                  {deciding ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Accept &amp; Enroll Student
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
