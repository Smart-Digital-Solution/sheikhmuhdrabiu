import { requireAdminPage } from "@/lib/auth";
import {
  SUPER_ADMIN_NAV,
  fetchApplications,
  fetchBranches,
  fetchStudents,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SuperAdminReportsPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const [branches, students, applications] = await Promise.all([
    fetchBranches(),
    fetchStudents(),
    fetchApplications(),
  ]);

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Student & Admission Reports"
      subtitle="Cross-branch comparative analytics for leadership review"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {branches.map((branch) => {
            const bStudents = students.filter((s) => s.branch_id === branch.id);
            const bApps = applications.filter((a) => a.branch_id === branch.id);
            const bPending = bApps.filter((a) => a.status === "pending").length;
            const bAccepted = bApps.filter((a) => a.status === "accepted").length;
            const bDeclined = bApps.filter((a) => a.status === "declined").length;
            const acceptanceRate = bApps.length
              ? Math.round((bAccepted / bApps.length) * 100)
              : 0;

            return (
              <div
                key={branch.id}
                className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#9e7419]">
                      {branch.is_main ? "Main Branch" : "Second Branch"}
                    </p>
                    <h2 className="font-display text-xl font-bold text-[#063723]">
                      {branch.short_name}
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#eaf5ef] px-3 py-1 text-xs font-bold text-[#0b4f32]">
                    {acceptanceRate}% Acceptance
                  </span>
                </div>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-[#f8faf8] p-3">
                    <dt className="text-xs text-slate-500">Permanent Students</dt>
                    <dd className="font-bold text-xl text-[#063723]">
                      {bStudents.length}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f8faf8] p-3">
                    <dt className="text-xs text-slate-500">Total Applications</dt>
                    <dd className="font-bold text-xl text-[#063723]">
                      {bApps.length}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-amber-50 p-3">
                    <dt className="text-xs text-amber-800">Pending</dt>
                    <dd className="font-bold text-lg text-amber-900">
                      {bPending}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-3">
                    <dt className="text-xs text-emerald-800">Accepted / Declined</dt>
                    <dd className="font-bold text-lg text-emerald-900">
                      {bAccepted} / {bDeclined}
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm text-sm text-slate-600">
          <p className="font-bold text-[#063723] mb-1">Report Snapshot Date</p>
          <p>
            Generated live from Supabase PostgreSQL on {formatDate(new Date())}.
            Use <strong>Export Data</strong> to download full Excel (.xlsx), CSV,
            or printable PDF registers.
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}
