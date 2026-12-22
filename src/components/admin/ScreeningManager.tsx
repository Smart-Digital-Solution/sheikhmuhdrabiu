"use client";

import { useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Plus,
  Trash2,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Branch, ScreeningDate } from "@/types/database";

interface ScreeningManagerProps {
  initialDates: ScreeningDate[];
  branches: Branch[];
  isSuperAdmin: boolean;
  canEdit: boolean;
}

export function ScreeningManager({
  initialDates,
  branches,
  isSuperAdmin,
  canEdit,
}: ScreeningManagerProps) {
  const [dates, setDates] = useState<ScreeningDate[]>(initialDates);
  const [title, setTitle] = useState("");
  const [screeningDate, setScreeningDate] = useState("");
  const [screeningTime, setScreeningTime] = useState("09:00 AM");
  const [venue, setVenue] = useState("");
  const [instructions, setInstructions] = useState("");
  const [branchId, setBranchId] = useState(isSuperAdmin ? "both" : "");
  const [isPublished, setIsPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/screening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          screening_date: screeningDate,
          screening_time: screeningTime,
          venue,
          instructions: instructions || null,
          branch_id: isSuperAdmin ? branchId : undefined,
          is_published: isPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Failed to save." });
        return;
      }
      const created = data.screeningDate as ScreeningDate;
      const norm = {
        ...created,
        branch: Array.isArray(created.branch)
          ? created.branch[0] ?? null
          : created.branch ?? null,
      };
      setDates((prev) => [...prev, norm]);
      setTitle("");
      setScreeningDate("");
      setVenue("");
      setInstructions("");
      setNotice({ type: "success", text: "Screening date added successfully." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: ScreeningDate) {
    if (!window.confirm(`Delete screening date "${item.title}"?`)) return;
    const res = await fetch(`/api/admin/screening/${item.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setDates((prev) => prev.filter((d) => d.id !== item.id));
      setNotice({ type: "success", text: "Screening date removed." });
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

      {canEdit && (
        <form
          onSubmit={handleCreate}
          className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-[#063723] flex items-center gap-2">
            <Plus className="h-5 w-5 text-[#0b4f32]" />
            Add Screening / Examination Date
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="md:col-span-2">
              <label className="block font-semibold mb-1">Screening Title *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. First Batch Qur'an Recitation Screening"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Date *</label>
              <input
                type="date"
                required
                value={screeningDate}
                onChange={(e) => setScreeningDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Time *</label>
              <input
                required
                value={screeningTime}
                onChange={(e) => setScreeningTime(e.target.value)}
                placeholder="e.g. 09:00 AM Prompt"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Venue *</label>
              <input
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Main Hall, School Campus"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>
            {isSuperAdmin && (
              <div>
                <label className="block font-semibold mb-1">Branch</label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white"
                >
                  <option value="both">Both Branches</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="md:col-span-2">
              <label className="block font-semibold mb-1">
                Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Bring printed confirmation slip and original certificate."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                id="sd_pub"
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-[#0b4f32]"
              />
              <label htmlFor="sd_pub" className="font-semibold text-[#063723]">
                Publish on website &amp; status checker
              </label>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Screening Date
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {dates.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No screening dates scheduled yet.
          </div>
        ) : (
          dates.map((sd) => {
            const canDeleteThis =
              canEdit && (isSuperAdmin || sd.branch_id !== null);
            return (
              <div
                key={sd.id}
                className="rounded-2xl border border-[#c99a2e]/35 bg-white p-5 shadow-sm flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="rounded-full bg-[#063723] px-2.5 py-0.5 text-[11px] font-bold text-[#e7c976]">
                      {sd.branch?.short_name ?? "Both Branches"}
                    </span>
                    {canDeleteThis && (
                      <button
                        type="button"
                        onClick={() => handleDelete(sd)}
                        className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <h3 className="font-bold text-[#063723]">{sd.title}</h3>
                  <div className="mt-2 space-y-1 text-xs text-slate-700">
                    <p className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-[#c99a2e]" />
                      {formatDate(sd.screening_date)}
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-[#c99a2e]" />
                      {sd.screening_time}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#c99a2e]" />
                      {sd.venue}
                    </p>
                  </div>
                  {sd.instructions && (
                    <p className="mt-2 text-xs text-slate-600 bg-[#f8faf8] p-2.5 rounded-lg">
                      {sd.instructions}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
