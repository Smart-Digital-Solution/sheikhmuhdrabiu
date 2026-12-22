"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Lock,
  User,
} from "lucide-react";
import { SCHOOL_INFO } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials. Please try again.");
        setLoading(false);
        return;
      }

      router.push(data.redirectTo || "/admin/super");
      router.refresh();
    } catch {
      setError("Network error occurred. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen islamic-pattern flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e7c976] hover:text-white mb-5"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Public Website
          </Link>
          <div className="mx-auto h-20 w-20 rounded-full overflow-hidden ring-4 ring-[#c99a2e] shadow-xl bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={SCHOOL_INFO.logoPath}
              alt="School Logo"
              className="h-full w-full object-cover"
            />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-4">
            Administrator Portal
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/80 mt-1">
            {SCHOOL_INFO.name}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white p-7 sm:p-8 shadow-2xl border border-[#c99a2e]/40 space-y-5"
        >
          <div className="flex items-center gap-2 rounded-xl bg-[#eaf5ef] border border-emerald-900/10 px-3.5 py-2.5 text-xs text-[#0b4f32] font-medium">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Restricted to authorized school administrators only (11 accounts).
          </div>

          <div>
            <label
              htmlFor="identifier"
              className="block text-sm font-semibold text-[#063723] mb-1.5"
            >
              Username or Email Address
            </label>
            <div className="relative">
              <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="identifier"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. superadmin or head.smn@msmr-quran.edu.ng"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-3 text-sm focus:border-[#0b4f32] focus:outline-none focus:ring-2 focus:ring-[#0b4f32]/20"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-[#063723]"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[#0b4f32] hover:text-[#9e7419]"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-11 py-3 text-sm focus:border-[#0b4f32] focus:outline-none focus:ring-2 focus:ring-[#0b4f32]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 flex items-start gap-2"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#063723] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Signing In..." : "Sign In to Dashboard"}
          </button>

          <p className="text-center text-xs text-slate-500 pt-1">
            No public registration is available. Contact the Super Admin or your Branch
            Head for account assistance.
          </p>
        </form>
      </div>
    </div>
  );
}
