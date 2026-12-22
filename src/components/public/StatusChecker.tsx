"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Loader2,
  AlertCircle,
  CalendarDays,
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Hourglass,
  XCircle,
} from "lucide-react";
import { formatDate, formatDateTime, statusBadgeClasses } from "@/lib/utils";
import type { PublicStatusResult } from "@/types/database";

export function StatusChecker({ initialApp }: { initialApp?: string }) {
  const [appNumber, setAppNumber] = useState(initialApp ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicStatusResult | null>(null);

  const performLookup = useCallback(async (value: string) => {
    const clean = value.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(
        `/api/applications/status?application_number=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Application not found.");
        return;
      }
      setResult(data.result as PublicStatusResult);
    } catch {
      setError("Network error while checking status. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialApp && initialApp.trim().length >= 6) {
      void performLookup(initialApp);
    }
  }, [initialApp, performLookup]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void performLookup(appNumber);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-emerald-900/12 bg-white p-6 sm:p-8 shadow-sm"
      >
        <label
          htmlFor="application_number"
          className="block text-sm font-bold text-[#063723] mb-2"
        >
          Application Number
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="application_number"
              type="text"
              required
              value={appNumber}
              onChange={(e) => setAppNumber(e.target.value.toUpperCase())}
              placeholder="e.g. MSMR-SMN-2026-0001"
              className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-3 text-sm font-mono uppercase focus:border-[#0b4f32] focus:outline-none focus:ring-2 focus:ring-[#0b4f32]/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b4f32] px-6 py-3 text-sm font-bold text-white hover:bg-[#063723] disabled:opacity-60 cursor-pointer transition-colors"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Check Status
          </button>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-[#0b4f32] shrink-0" />
          For your privacy, phone numbers, dates of birth, and uploaded documents are
          never shown publicly.
        </p>
      </form>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 flex items-start gap-2.5">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="rounded-3xl border border-emerald-900/15 bg-white p-6 sm:p-8 shadow-md space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Application Number
              </p>
              <p className="font-mono text-xl font-bold text-[#063723] mt-0.5">
                {result.application_number}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${statusBadgeClasses(
                result.status
              )}`}
            >
              {result.status === "accepted" && <CheckCircle2 className="h-4 w-4" />}
              {result.status === "pending" && <Hourglass className="h-4 w-4" />}
              {result.status === "declined" && <XCircle className="h-4 w-4" />}
              {result.status}
            </span>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-[#f8faf8] p-4 border border-emerald-900/5">
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Student Name
              </dt>
              <dd className="font-bold text-[#063723] mt-1">{result.full_name}</dd>
            </div>
            <div className="rounded-xl bg-[#f8faf8] p-4 border border-emerald-900/5">
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Selected Branch
              </dt>
              <dd className="font-bold text-[#063723] mt-1">{result.branch_name}</dd>
            </div>
            <div className="rounded-xl bg-[#f8faf8] p-4 border border-emerald-900/5 sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Application Date
              </dt>
              <dd className="font-semibold text-slate-800 mt-1">
                {formatDateTime(result.submitted_at)}
              </dd>
            </div>
          </dl>

          {result.decision_note && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Admission Note
              </p>
              <p>{result.decision_note}</p>
            </div>
          )}

          {result.screening_date && (
            <div className="rounded-2xl bg-[#fbf6e6] border border-[#c99a2e]/40 p-5 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#7a5a12]">
                Upcoming Screening Information
              </p>
              <h3 className="font-bold text-[#063723] text-base">
                {result.screening_title}
              </h3>
              <div className="space-y-1 text-sm text-slate-700">
                <p className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#c99a2e]" />
                  <span>{formatDate(result.screening_date)}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#c99a2e]" />
                  <span>{result.screening_time}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#c99a2e]" />
                  <span>{result.screening_venue}</span>
                </p>
              </div>
              {result.screening_instructions && (
                <p className="text-xs text-slate-600 pt-2 border-t border-[#c99a2e]/25">
                  {result.screening_instructions}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
