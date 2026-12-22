"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  Shield,
  UserPlus,
  Power,
} from "lucide-react";
import { ADMIN_QUOTAS, ROLE_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
import type { AdminProfile, Branch } from "@/types/database";

interface AdminsManagerProps {
  initialAdmins: AdminProfile[];
  branches: Branch[];
  isSuperAdmin: boolean;
  fixedBranchId?: string | null;
  onlyRole?: "branch_head" | "assistant_admin";
}

export function AdminsManager({
  initialAdmins,
  branches,
  isSuperAdmin,
  fixedBranchId,
  onlyRole,
}: AdminsManagerProps) {
  const [admins, setAdmins] = useState<AdminProfile[]>(initialAdmins);
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"branch_head" | "assistant_admin">(
    onlyRole ?? "assistant_admin"
  );
  const [branchId, setBranchId] = useState(
    fixedBranchId || branches[0]?.id || ""
  );
  const [tempPassword, setTempPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const visibleAdmins = onlyRole
    ? admins.filter((a) => a.role === onlyRole)
    : admins;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim().toLowerCase(),
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          role: isSuperAdmin ? role : "assistant_admin",
          branch_id: isSuperAdmin ? branchId : fixedBranchId,
          temporary_password: tempPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Failed to create account." });
        return;
      }
      const created = data.admin as AdminProfile;
      const norm = {
        ...created,
        branch: Array.isArray(created.branch)
          ? created.branch[0] ?? null
          : created.branch ?? null,
      };
      setAdmins((prev) => [...prev, norm]);
      setUsername("");
      setFullName("");
      setEmail("");
      setPhone("");
      setTempPassword("");
      setNotice({
        type: "success",
        text: `Created account "${norm.username}". They must change their temporary password on first login.`,
      });
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(target: AdminProfile) {
    setNotice(null);
    const res = await fetch(`/api/admin/admins/${target.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !target.is_active }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ type: "error", text: data.error || "Update failed." });
      return;
    }
    setAdmins((prev) =>
      prev.map((a) =>
        a.id === target.id ? { ...a, is_active: !target.is_active } : a
      )
    );
    setNotice({
      type: "success",
      text: `${target.username} ${!target.is_active ? "activated" : "deactivated"}.`,
    });
  }

  async function resetPassword(target: AdminProfile) {
    const newPw = window.prompt(
      `Enter a new temporary password for "${target.username}" (min 8 characters):`
    );
    if (!newPw) return;
    if (newPw.length < 8) {
      setNotice({
        type: "error",
        text: "Temporary password must be at least 8 characters.",
      });
      return;
    }
    const res = await fetch(`/api/admin/admins/${target.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ new_temporary_password: newPw }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ type: "error", text: data.error || "Reset failed." });
      return;
    }
    setAdmins((prev) =>
      prev.map((a) =>
        a.id === target.id ? { ...a, must_change_password: true } : a
      )
    );
    setNotice({
      type: "success",
      text: `Temporary password reset for "${target.username}". Password change will be required on next login.`,
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#c99a2e]/40 bg-[#fbf6e6] p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#6b4f10]">
        <div className="flex items-center gap-2 font-semibold">
          <Shield className="h-4 w-4" />
          Strict Account Structure Enforced by Database: 1 Super Admin &bull; 2 Branch
          Heads &bull; 8 Assistant Admins (4 per branch) = {ADMIN_QUOTAS.TOTAL} Total
        </div>
        <span className="font-bold">
          Active Shown: {visibleAdmins.length}
        </span>
      </div>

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

      {/* Create Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-4"
      >
        <h2 className="font-display text-lg font-bold text-[#063723] flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-[#0b4f32]" />
          Create{" "}
          {onlyRole === "branch_head"
            ? "Branch Head Account"
            : "Assistant Admin Account"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div>
            <label className="block font-semibold mb-1">Full Name *</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Username *</label>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="e.g. smn.assistant1"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
          {isSuperAdmin && !onlyRole && (
            <div>
              <label className="block font-semibold mb-1">Role *</label>
              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as "branch_head" | "assistant_admin")
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white"
              >
                <option value="assistant_admin">Assistant Admin</option>
                <option value="branch_head">Branch Head</option>
              </select>
            </div>
          )}
          {isSuperAdmin && (
            <div>
              <label className="block font-semibold mb-1">Branch *</label>
              <select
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
          <div>
            <label className="block font-semibold mb-1">
              Temporary Password *
            </label>
            <input
              type="text"
              required
              minLength={8}
              value={tempPassword}
              onChange={(e) => setTempPassword(e.target.value)}
              placeholder="Min. 8 chars"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Account
          </button>
        </div>
      </form>

      {/* Accounts Table */}
      <div className="rounded-2xl border border-emerald-900/10 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f4f7f5] text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5">Administrator</th>
                <th className="px-4 py-3.5">Username</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Branch</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Last Login</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleAdmins.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No administrator accounts in this view yet.
                  </td>
                </tr>
              ) : (
                visibleAdmins.map((a) => (
                  <tr key={a.id} className="hover:bg-[#f8faf8]">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#063723]">{a.full_name}</p>
                      <p className="text-xs text-slate-500">{a.email}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs">{a.username}</td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#0b4f32]">
                      {ROLE_LABELS[a.role]}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {a.branch?.short_name ?? "All Branches"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          a.is_active
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-rose-50 text-rose-800 border border-rose-200"
                        }`}
                      >
                        {a.is_active ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {formatDateTime(a.last_login_at)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {a.role !== "super_admin" && (
                          <>
                            <button
                              type="button"
                              onClick={() => resetPassword(a)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#c99a2e]/50 bg-[#fbf6e6] px-2.5 py-1.5 text-xs font-semibold text-[#6b4f10] cursor-pointer"
                              title="Reset temporary password"
                            >
                              <KeyRound className="h-3.5 w-3.5" />
                              Reset PW
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleActive(a)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <Power className="h-3.5 w-3.5" />
                              {a.is_active ? "Deactivate" : "Activate"}
                            </button>
                          </>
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
    </div>
  );
}
