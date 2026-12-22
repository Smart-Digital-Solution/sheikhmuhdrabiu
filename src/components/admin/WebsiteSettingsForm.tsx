"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import type { WebsiteSettings } from "@/types/database";

export function WebsiteSettingsForm({
  initialSettings,
}: {
  initialSettings: WebsiteSettings;
}) {
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Save failed." });
        return;
      }
      setNotice({
        type: "success",
        text: "Website settings updated successfully.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-emerald-900/10 bg-white p-6 sm:p-8 shadow-sm max-w-3xl space-y-5 text-sm"
    >
      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 flex items-center gap-2 ${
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block font-semibold mb-1">Official School Name</label>
          <input
            required
            value={form.school_name}
            onChange={(e) => setForm({ ...form, school_name: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block font-semibold mb-1">Arabic School Title</label>
          <input
            required
            value={form.arabic_name}
            onChange={(e) => setForm({ ...form, arabic_name: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-arabic text-lg"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block font-semibold mb-1">Founder Tribute Name</label>
          <input
            required
            value={form.founder_name}
            onChange={(e) => setForm({ ...form, founder_name: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block font-semibold mb-1">Homepage Welcome Message</label>
          <textarea
            rows={3}
            required
            value={form.welcome_message}
            onChange={(e) =>
              setForm({ ...form, welcome_message: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Contact Email</label>
          <input
            type="email"
            value={form.contact_email}
            onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Contact Phone</label>
          <input
            value={form.contact_phone}
            onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Facebook URL</label>
          <input
            type="url"
            value={form.facebook_url}
            onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
            placeholder="https://facebook.com/..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Instagram URL</label>
          <input
            type="url"
            value={form.instagram_url}
            onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
            placeholder="https://instagram.com/..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">YouTube URL</label>
          <input
            type="url"
            value={form.youtube_url}
            onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
            placeholder="https://youtube.com/..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">WhatsApp Number</label>
          <input
            value={form.whatsapp_number}
            onChange={(e) =>
              setForm({ ...form, whatsapp_number: e.target.value })
            }
            placeholder="+2348000000000"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>
        <div className="sm:col-span-2 flex items-center gap-2 pt-2">
          <input
            id="global_open"
            type="checkbox"
            checked={form.admissions_open}
            onChange={(e) =>
              setForm({ ...form, admissions_open: e.target.checked })
            }
            className="h-4 w-4 accent-[#0b4f32]"
          />
          <label htmlFor="global_open" className="font-semibold text-[#063723]">
            Accept online admission applications globally across both branches
          </label>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-6 py-3 font-bold text-white cursor-pointer"
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        Save Website Settings
      </button>
    </form>
  );
}
