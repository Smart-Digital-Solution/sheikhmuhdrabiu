"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, KeyRound, Loader2, Save } from "lucide-react";
import { ROLE_LABELS } from "@/lib/constants";
import type { AdminProfile } from "@/types/database";

export function ProfileForm({ admin }: { admin: AdminProfile }) {
  const [fullName, setFullName] = useState(admin.full_name);
  const [phone, setPhone] = useState(admin.phone ?? "");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Update failed." });
      } else {
        setNotice({ type: "success", text: "Profile updated successfully." });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-emerald-900/10 bg-white p-6 sm:p-8 shadow-sm space-y-4 text-sm"
      >
        <h2 className="font-display text-xl font-bold text-[#063723]">
          My Administrator Profile
        </h2>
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
          <div>
            <label className="block font-semibold mb-1">Username</label>
            <input
              disabled
              value={admin.username}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-500 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Assigned Role</label>
            <input
              disabled
              value={ROLE_LABELS[admin.role]}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Email</label>
            <input
              disabled
              value={admin.email}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-500"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Full Name</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Phone Number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-2.5 font-bold text-white cursor-pointer"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Profile
        </button>
      </form>

      <div className="rounded-3xl border border-[#c99a2e]/35 bg-[#fbf6e6] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-[#063723]">Password &amp; Security</h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Update your login password regularly to keep the school portal secure.
          </p>
        </div>
        <Link
          href="/change-password"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-4 py-2.5 text-xs font-bold text-white"
        >
          <KeyRound className="h-4 w-4" />
          Change Password
        </Link>
      </div>
    </div>
  );
}
