"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import type { Branch } from "@/types/database";

export function BranchesManager({
  initialBranches,
}: {
  initialBranches: Branch[];
}) {
  const [branches, setBranches] = useState<Branch[]>(initialBranches);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function updateField(id: string, field: keyof Branch, value: unknown) {
    setBranches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  }

  async function saveBranch(b: Branch) {
    setSavingId(b.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/branches/${b.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: b.name,
          address: b.address,
          phone: b.phone,
          email: b.email,
          description: b.description,
          admissions_open: b.admissions_open,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Update failed." });
        return;
      }
      setNotice({
        type: "success",
        text: `Saved configuration for ${b.name}.`,
      });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {branches.map((b) => (
          <div
            key={b.id}
            className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-4 text-sm"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#0b4f32] px-3 py-1 text-xs font-bold text-[#e7c976]">
                {b.code} &bull; {b.is_main ? "Main Branch" : "Second Branch"}
              </span>
              <label className="inline-flex items-center gap-2 font-semibold text-xs text-[#063723]">
                <input
                  type="checkbox"
                  checked={b.admissions_open}
                  onChange={(e) =>
                    updateField(b.id, "admissions_open", e.target.checked)
                  }
                  className="h-4 w-4 accent-[#0b4f32]"
                />
                Admissions Open
              </label>
            </div>
            <div>
              <label className="block font-semibold mb-1">Display Name</label>
              <input
                value={b.name}
                onChange={(e) => updateField(b.id, "name", e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Address</label>
              <input
                value={b.address}
                onChange={(e) => updateField(b.id, "address", e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Phone</label>
                <input
                  value={b.phone}
                  onChange={(e) => updateField(b.id, "phone", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Email</label>
                <input
                  value={b.email}
                  onChange={(e) => updateField(b.id, "email", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold mb-1">Description</label>
              <textarea
                rows={3}
                value={b.description}
                onChange={(e) =>
                  updateField(b.id, "description", e.target.value)
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>
            <button
              type="button"
              disabled={savingId === b.id}
              onClick={() => saveBranch(b)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-2.5 font-bold text-white cursor-pointer"
            >
              {savingId === b.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Branch Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
