"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Loader2, AlertCircle, CheckCircle2, ShieldAlert } from "lucide-react";
import { SCHOOL_INFO } from "@/lib/constants";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update password.");
        setLoading(false);
        return;
      }
      setSuccess(true);
      setTimeout(() => {
        router.push(data.redirectTo || "/login");
        router.refresh();
      }, 1400);
    } catch {
      setError("Network error occurred.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen islamic-pattern flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl border border-[#c99a2e]/40">
        <div className="text-center mb-6">
          <div className="mx-auto h-14 w-14 rounded-full overflow-hidden ring-2 ring-[#c99a2e] bg-white mb-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={SCHOOL_INFO.logoPath}
              alt="Logo"
              className="h-full w-full object-cover"
            />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#063723]">
            Set New Password
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Use at least 8 characters with uppercase, lowercase, and a number.
          </p>
        </div>

        {success ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-2">
            <CheckCircle2 className="h-8 w-8 text-emerald-700 mx-auto" />
            <p className="font-bold text-emerald-900 text-sm">
              Password Updated Successfully
            </p>
            <p className="text-xs text-emerald-800">Redirecting to your dashboard...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-xl bg-[#fbf6e6] border border-[#c99a2e]/40 p-3 text-xs text-[#6b4f10] flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Ensure you arrived from a valid password reset link or an active login
                session.
              </span>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#063723] mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new strong password"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-3 text-sm focus:border-[#0b4f32] focus:outline-none focus:ring-2 focus:ring-[#0b4f32]/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#063723] mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-3 text-sm focus:border-[#0b4f32] focus:outline-none focus:ring-2 focus:ring-[#0b4f32]/20"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-3 text-sm font-bold text-white hover:bg-[#063723] disabled:opacity-60 cursor-pointer"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Save New Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
