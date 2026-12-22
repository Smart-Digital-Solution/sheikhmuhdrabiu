import { ShieldCheck, Lock, DatabaseBackup, CheckCircle2 } from "lucide-react";
import { requireAdminPage } from "@/lib/auth";
import { SUPER_ADMIN_NAV, fetchAdminAccounts } from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ADMIN_QUOTAS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function SuperAdminSecurityPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const admins = await fetchAdminAccounts();

  const superCount = admins.filter((a) => a.role === "super_admin").length;
  const headCount = admins.filter((a) => a.role === "branch_head").length;
  const asstCount = admins.filter((a) => a.role === "assistant_admin").length;
  const pendingPwChange = admins.filter((a) => a.must_change_password).length;

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Security Settings & Backup Strategy"
      subtitle="Monitor access control compliance, RLS protections, and recovery procedures"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-emerald-200 bg-white p-5">
            <p className="text-xs font-bold uppercase text-slate-500">Super Admin</p>
            <p className="font-display text-2xl font-bold text-[#063723] mt-1">
              {superCount} / {ADMIN_QUOTAS.SUPER_ADMIN}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-white p-5">
            <p className="text-xs font-bold uppercase text-slate-500">Branch Heads</p>
            <p className="font-display text-2xl font-bold text-[#063723] mt-1">
              {headCount} / 2
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-white p-5">
            <p className="text-xs font-bold uppercase text-slate-500">
              Assistant Admins
            </p>
            <p className="font-display text-2xl font-bold text-[#063723] mt-1">
              {asstCount} / 8
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
            <p className="text-xs font-bold uppercase text-amber-800">
              Awaiting First PW Change
            </p>
            <p className="font-display text-2xl font-bold text-amber-900 mt-1">
              {pendingPwChange}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#063723] flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#0b4f32]" />
              Active Security Controls
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {[
                "PostgreSQL Row Level Security (RLS) enforces strict branch isolation.",
                "Database triggers lock the system to exactly 2 branches and 11 admin accounts.",
                "Private storage buckets protect student passport photos & certificates.",
                "Signed short-lived URLs (5-minute expiry) gate private document previews.",
                "Server-only Service Role key never reaches browser bundles.",
                "Magic-byte verification validates every uploaded image or PDF file.",
                "Immutable activity logs block UPDATE and DELETE for all roles.",
                "Temporary passwords require mandatory rotation on first sign-in.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-[#c99a2e]/35 bg-[#fbf6e6] p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#063723] flex items-center gap-2">
              <DatabaseBackup className="h-5 w-5 text-[#9e7419]" />
              Backup &amp; Disaster Recovery Guide
            </h2>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              <p>
                <strong>1. Automated Daily Backups:</strong> In Supabase Dashboard
                &rarr; Database &rarr; Backups, confirm daily PostgreSQL backups are
                enabled (and Point-in-Time Recovery on Pro plans).
              </p>
              <p>
                <strong>2. Weekly Manual Student Export:</strong> Visit{" "}
                <em>Export Data</em> every week to download an offline Excel (
                <code>.xlsx</code>) and CSV copy of both branches into secure school
                storage.
              </p>
              <p>
                <strong>3. Restoring from Backup:</strong> In Supabase Dashboard
                &rarr; Database &rarr; Backups, select the desired recovery snapshot
                and click Restore, or run <code>psql</code> against a fresh project
                with your downloaded SQL dump.
              </p>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#6b4f10] pt-1">
                <Lock className="h-4 w-4" />
                Only the Super Admin and Branch Heads can delete student records.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
