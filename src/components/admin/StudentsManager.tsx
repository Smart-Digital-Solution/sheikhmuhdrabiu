"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  Pencil,
  Printer,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { formatDate, statusBadgeClasses } from "@/lib/utils";
import type { AdmissionStatus, Branch, StudentRecord } from "@/types/database";

interface StudentsManagerProps {
  initialStudents: StudentRecord[];
  branches: Branch[];
  isSuperAdmin: boolean;
  canDelete: boolean;
  addStudentHref: string;
  initialStatusFilter?: string;
}

export function StudentsManager({
  initialStudents,
  branches,
  isSuperAdmin,
  canDelete,
  addStudentHref,
  initialStatusFilter = "all",
}: StudentsManagerProps) {
  const [students, setStudents] = useState<StudentRecord[]>(initialStudents);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [branchFilter, setBranchFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const [viewing, setViewing] = useState<StudentRecord | null>(null);
  const [passportUrl, setPassportUrl] = useState<string | null>(null);
  const [certUrl, setCertUrl] = useState<string | null>(null);
  const [loadingFiles, setLoadingFiles] = useState(false);

  const [editing, setEditing] = useState<StudentRecord | null>(null);
  const [editForm, setEditForm] = useState({
    full_name: "",
    date_of_birth: "",
    previous_school_name: "",
    student_phone: "",
    guardian_phone: "",
    admission_status: "accepted" as AdmissionStatus,
    notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<StudentRecord | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filtered = students
    .filter((s) => {
      if (statusFilter !== "all" && s.admission_status !== statusFilter)
        return false;
      if (isSuperAdmin && branchFilter !== "all" && s.branch_id !== branchFilter)
        return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          s.full_name.toLowerCase().includes(q) ||
          s.student_id.toLowerCase().includes(q) ||
          (s.application_number ?? "").toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "name_asc") return a.full_name.localeCompare(b.full_name);
      if (sortBy === "name_desc") return b.full_name.localeCompare(a.full_name);
      if (sortBy === "oldest")
        return (
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });

  async function openView(s: StudentRecord) {
    setViewing(s);
    setPassportUrl(null);
    setCertUrl(null);
    if (!s.passport_path && !s.certificate_path) return;
    setLoadingFiles(true);
    try {
      const jobs: Promise<void>[] = [];
      if (s.passport_path) {
        jobs.push(
          fetch(
            `/api/admin/files/signed-url?bucket=student-passports&path=${encodeURIComponent(
              s.passport_path
            )}`
          ).then(async (r) => {
            if (r.ok) setPassportUrl((await r.json()).signedUrl);
          })
        );
      }
      if (s.certificate_path) {
        jobs.push(
          fetch(
            `/api/admin/files/signed-url?bucket=student-certificates&path=${encodeURIComponent(
              s.certificate_path
            )}`
          ).then(async (r) => {
            if (r.ok) setCertUrl((await r.json()).signedUrl);
          })
        );
      }
      await Promise.all(jobs);
    } finally {
      setLoadingFiles(false);
    }
  }

  function openEdit(s: StudentRecord) {
    setEditing(s);
    setEditForm({
      full_name: s.full_name,
      date_of_birth: s.date_of_birth,
      previous_school_name: s.previous_school_name,
      student_phone: s.student_phone,
      guardian_phone: s.guardian_phone,
      admission_status: s.admission_status,
      notes: s.notes ?? "",
    });
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/students/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Update failed." });
        return;
      }
      const updated = data.student as StudentRecord;
      const norm = {
        ...updated,
        branch: Array.isArray(updated.branch)
          ? updated.branch[0] ?? null
          : updated.branch ?? editing.branch,
      };
      setStudents((prev) =>
        prev.map((item) => (item.id === editing.id ? norm : item))
      );
      setEditing(null);
      setNotice({ type: "success", text: `Updated record for ${norm.full_name}.` });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/students/${deleting.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Delete failed." });
        setDeleting(null);
        return;
      }
      setStudents((prev) => prev.filter((s) => s.id !== deleting.id));
      setNotice({
        type: "success",
        text: `Deleted student record ${deleting.student_id}.`,
      });
      setDeleting(null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Controls */}
      <div className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm flex flex-col xl:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, Student ID, or application number..."
            className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-[#0b4f32] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="accepted">Accepted</option>
            <option value="pending">Pending</option>
            <option value="declined">Declined</option>
          </select>
          {isSuperAdmin && (
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
            >
              <option value="all">Both Branches</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.short_name}
                </option>
              ))}
            </select>
          )}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name_asc">Name (A–Z)</option>
            <option value="name_desc">Name (Z–A)</option>
          </select>
          <Link
            href={addStudentHref}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b4f32] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#063723]"
          >
            <UserPlus className="h-4 w-4" />
            Add Student
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-emerald-900/10 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f4f7f5] text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5">Student ID</th>
                <th className="px-4 py-3.5">Full Name</th>
                {isSuperAdmin && <th className="px-4 py-3.5">Branch</th>}
                <th className="px-4 py-3.5">App No.</th>
                <th className="px-4 py-3.5">Guardian Phone</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={isSuperAdmin ? 7 : 6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No students found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-[#f8faf8]">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#063723]">
                      {s.student_id}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {s.full_name}
                    </td>
                    {isSuperAdmin && (
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {s.branch?.short_name ?? "—"}
                      </td>
                    )}
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                      {s.application_number ?? "Manual"}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {s.guardian_phone}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${statusBadgeClasses(
                          s.admission_status
                        )}`}
                      >
                        {s.admission_status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openView(s)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-emerald-50 hover:text-[#0b4f32] cursor-pointer"
                          title="View profile"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(s)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-amber-50 hover:text-amber-700 cursor-pointer"
                          title="Edit student"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleting(s)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                            title="Delete student"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="print-container w-full max-w-2xl rounded-3xl bg-white shadow-2xl overflow-hidden my-8">
            <div className="flex items-center justify-between bg-[#063723] px-6 py-4 text-white no-print">
              <div>
                <p className="text-xs text-[#e7c976] font-semibold uppercase tracking-wider">
                  Student Profile
                </p>
                <h2 className="font-display text-xl font-bold">{viewing.student_id}</h2>
              </div>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="rounded-lg p-1.5 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex flex-col sm:flex-row gap-5">
                <div className="w-32 shrink-0">
                  {loadingFiles ? (
                    <div className="h-36 rounded-xl bg-slate-100 flex items-center justify-center">
                      <Loader2 className="h-5 w-5 animate-spin text-[#0b4f32]" />
                    </div>
                  ) : passportUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={passportUrl}
                      alt={viewing.full_name}
                      className="h-36 w-32 rounded-xl object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="h-36 rounded-xl bg-[#eaf5ef] flex items-center justify-center text-xs text-slate-500 text-center px-2">
                      No Photo
                    </div>
                  )}
                </div>
                <dl className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Full Name</dt>
                    <dd className="font-bold text-[#063723]">{viewing.full_name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Branch</dt>
                    <dd className="font-semibold">{viewing.branch?.name ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Date of Birth</dt>
                    <dd>{formatDate(viewing.date_of_birth)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Previous School</dt>
                    <dd>{viewing.previous_school_name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Student Phone</dt>
                    <dd>{viewing.student_phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Guardian Phone</dt>
                    <dd>{viewing.guardian_phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Application Date</dt>
                    <dd>{formatDate(viewing.application_date)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Admission Date</dt>
                    <dd>{formatDate(viewing.admission_date)}</dd>
                  </div>
                </dl>
              </div>
              {viewing.notes && (
                <div className="rounded-xl bg-[#f8faf8] p-3.5 text-sm text-slate-700 border border-slate-100">
                  <strong className="text-xs uppercase text-slate-500 block mb-1">
                    Notes
                  </strong>
                  {viewing.notes}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-100 no-print">
                {certUrl && (
                  <a
                    href={certUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#c99a2e] bg-[#fbf6e6] px-4 py-2 text-xs font-bold text-[#6b4f10]"
                  >
                    <FileText className="h-4 w-4" />
                    View Certificate
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  Print Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-xl rounded-3xl bg-white shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between bg-[#063723] px-6 py-4 text-white">
              <h2 className="font-display text-lg font-bold">
                Edit Student: {editing.student_id}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div>
                <label className="block font-semibold mb-1">Full Name</label>
                <input
                  required
                  value={editForm.full_name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, full_name: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={editForm.date_of_birth}
                    onChange={(e) =>
                      setEditForm({ ...editForm, date_of_birth: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Status</label>
                  <select
                    value={editForm.admission_status}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        admission_status: e.target.value as AdmissionStatus,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white"
                  >
                    <option value="accepted">Accepted</option>
                    <option value="pending">Pending</option>
                    <option value="declined">Declined</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Previous School</label>
                <input
                  required
                  value={editForm.previous_school_name}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      previous_school_name: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Student Phone</label>
                  <input
                    required
                    value={editForm.student_phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, student_phone: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Guardian Phone</label>
                  <input
                    required
                    value={editForm.guardian_phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, guardian_phone: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={editForm.notes}
                  onChange={(e) =>
                    setEditForm({ ...editForm, notes: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-2 font-bold text-white cursor-pointer"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <h2 className="font-display text-xl font-bold text-rose-800">
              Confirm Permanent Deletion
            </h2>
            <p className="text-sm text-slate-600">
              Are you sure you want to permanently delete student record{" "}
              <strong>{deleting.full_name}</strong> ({deleting.student_id})? This
              action will be recorded in the Activity Log and cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={confirmDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white hover:bg-rose-800 cursor-pointer"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Yes, Delete Student
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
