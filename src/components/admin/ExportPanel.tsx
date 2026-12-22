"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, FileText, Printer } from "lucide-react";
import { formatDate, statusBadgeClasses } from "@/lib/utils";
import type { Branch, StudentRecord } from "@/types/database";

interface ExportPanelProps {
  students: StudentRecord[];
  branches: Branch[];
  isSuperAdmin: boolean;
}

export function ExportPanel({
  students,
  branches,
  isSuperAdmin,
}: ExportPanelProps) {
  const [branchId, setBranchId] = useState("all");
  const [status, setStatus] = useState("all");

  const filtered = students.filter((s) => {
    if (isSuperAdmin && branchId !== "all" && s.branch_id !== branchId)
      return false;
    if (status !== "all" && s.admission_status !== status) return false;
    return true;
  });

  function buildUrl(format: "xlsx" | "csv") {
    const params = new URLSearchParams({ format });
    if (isSuperAdmin && branchId !== "all") params.set("branch_id", branchId);
    if (status !== "all") params.set("status", status);
    return `/api/admin/export?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-5 no-print">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          {isSuperAdmin && (
            <div>
              <label className="block font-semibold mb-1.5">Branch Scope</label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white"
              >
                <option value="all">Both Branches Together</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block font-semibold mb-1.5">Admission Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="accepted">Accepted Only</option>
              <option value="pending">Pending Only</option>
              <option value="declined">Declined Only</option>
            </select>
          </div>

          <div className="flex items-end">
            <p className="text-sm font-semibold text-[#063723] bg-[#eaf5ef] rounded-xl px-4 py-2.5 w-full">
              Matching Records: <span className="font-bold">{filtered.length}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={buildUrl("xlsx")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-3 text-sm font-bold text-white hover:bg-[#063723]"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export Excel (.xlsx)
          </a>
          <a
            href={buildUrl("csv")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#c99a2e] bg-[#fbf6e6] px-5 py-3 text-sm font-bold text-[#6b4f10] hover:bg-[#f5e7bd]"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#063723] hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Printable Preview Table */}
      <div className="print-container rounded-2xl border border-emerald-900/10 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#063723] flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#c99a2e]" />
              Printable Student Register Preview
            </h2>
            <p className="text-xs text-slate-500">
              Muassasatu Sheikh Muhammad Rabiu Littahfizul Quran
            </p>
          </div>
          <span className="text-xs text-slate-500">
            Generated {formatDate(new Date())}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f4f7f5] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Student ID</th>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">Branch</th>
                <th className="px-4 py-3">Student Phone</th>
                <th className="px-4 py-3">Guardian Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Admitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No student records match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-2.5 font-mono font-bold">{s.student_id}</td>
                    <td className="px-4 py-2.5 font-semibold">{s.full_name}</td>
                    <td className="px-4 py-2.5">{s.branch?.short_name ?? "—"}</td>
                    <td className="px-4 py-2.5">{s.student_phone}</td>
                    <td className="px-4 py-2.5">{s.guardian_phone}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${statusBadgeClasses(
                          s.admission_status
                        )}`}
                      >
                        {s.admission_status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">{formatDate(s.admission_date)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
