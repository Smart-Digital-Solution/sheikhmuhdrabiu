"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Megaphone,
  Plus,
  Trash2,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Announcement, Branch } from "@/types/database";

interface AnnouncementsManagerProps {
  initialAnnouncements: Announcement[];
  branches: Branch[];
  isSuperAdmin: boolean;
}

export function AnnouncementsManager({
  initialAnnouncements,
  branches,
  isSuperAdmin,
}: AnnouncementsManagerProps) {
  const [items, setItems] = useState<Announcement[]>(initialAnnouncements);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [branchId, setBranchId] = useState(isSuperAdmin ? "both" : "");
  const [publishDate, setPublishDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [expiryDate, setExpiryDate] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [docFile, setDocFile] = useState<File | null>(null);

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
      const fd = new FormData();
      fd.append("title", title);
      fd.append("content", content);
      if (isSuperAdmin) fd.append("branch_id", branchId);
      fd.append("publish_date", publishDate);
      if (expiryDate) fd.append("expiry_date", expiryDate);
      fd.append("is_published", String(isPublished));
      if (imageFile) fd.append("image", imageFile);
      if (docFile) fd.append("document", docFile);

      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Failed to publish." });
        return;
      }

      const created = data.announcement as Announcement;
      const norm = {
        ...created,
        branch: Array.isArray(created.branch)
          ? created.branch[0] ?? null
          : created.branch ?? null,
      };
      setItems((prev) => [norm, ...prev]);
      setTitle("");
      setContent("");
      setExpiryDate("");
      setImageFile(null);
      setDocFile(null);
      setNotice({ type: "success", text: "Announcement saved successfully." });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(item: Announcement) {
    const res = await fetch(`/api/admin/announcements/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: !item.is_published }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((a) =>
          a.id === item.id ? { ...a, is_published: !a.is_published } : a
        )
      );
    }
  }

  async function handleDelete(item: Announcement) {
    if (!window.confirm(`Delete announcement "${item.title}"?`)) return;
    const res = await fetch(`/api/admin/announcements/${item.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((a) => a.id !== item.id));
      setNotice({ type: "success", text: "Announcement deleted." });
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

      <form
        onSubmit={handleCreate}
        className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-4"
      >
        <h2 className="font-display text-lg font-bold text-[#063723] flex items-center gap-2">
          <Plus className="h-5 w-5 text-[#0b4f32]" />
          Create New Announcement
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="md:col-span-2">
            <label className="block font-semibold mb-1">Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 2026/2027 Admission Screening Now Open"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold mb-1">Content *</label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the full announcement details..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>

          {isSuperAdmin && (
            <div>
              <label className="block font-semibold mb-1">Target Branch</label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white"
              >
                <option value="both">Both Branches (Global)</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block font-semibold mb-1">Publish Date *</label>
            <input
              type="date"
              required
              value={publishDate}
              onChange={(e) => setPublishDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">
              Expiry Date (Optional)
            </label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>

          <div className="flex items-center gap-2 pt-6">
            <input
              id="is_published"
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-[#0b4f32]"
            />
            <label htmlFor="is_published" className="font-semibold text-[#063723]">
              Publish immediately on public website
            </label>
          </div>

          <div>
            <label className="block font-semibold mb-1">
              Optional Image (JPG/PNG)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#eaf5ef] file:px-3 file:py-2 file:font-semibold file:text-[#0b4f32]"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">
              Optional PDF / Document
            </label>
            <input
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#fbf6e6] file:px-3 file:py-2 file:font-semibold file:text-[#7a5a12]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#063723] cursor-pointer"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Announcement
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-[#063723] flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-[#c99a2e]" />
          Announcements ({items.length})
        </h3>
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No announcements created yet.
          </div>
        ) : (
          items.map((item) => {
            const canModify = isSuperAdmin || item.branch_id !== null;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#eaf5ef] px-2.5 py-0.5 text-[11px] font-bold text-[#0b4f32]">
                      {item.branch?.short_name ?? "Both Branches"}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.is_published
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.is_published ? "Published" : "Draft"}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDate(item.publish_date)}
                    </span>
                  </div>
                  <h4 className="font-bold text-[#063723]">{item.title}</h4>
                  <p className="text-sm text-slate-600 line-clamp-2">
                    {item.content}
                  </p>
                </div>
                {canModify && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePublish(item)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 cursor-pointer"
                    >
                      {item.is_published ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-700 hover:bg-rose-50 cursor-pointer"
                      aria-label="Delete announcement"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
