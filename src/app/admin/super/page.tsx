import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  Shield,
  Users,
  XCircle,
} from "lucide-react";
import { requireAdminPage } from "@/lib/auth";
import {
  SUPER_ADMIN_NAV,
  fetchAdminAccounts,
  fetchApplications,
  fetchBranches,
  fetchStudents,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { StatCard } from "@/components/admin/StatCard";
import { formatDate, statusBadgeClasses } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SuperAdminDashboardPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const [branches, students, applications, admins] = await Promise.all([
    fetchBranches(),
    fetchStudents(),
    fetchApplications(),
    fetchAdminAccounts(),
  ]);

  const smn = branches.find((b) => b.code === "SMN");
  const gd = branches.find((b) => b.code === "GD");

  const pendingApps = applications.filter((a) => a.status === "pending").length;
  const acceptedApps = applications.filter((a) => a.status === "accepted").length;
  const declinedApps = applications.filter((a) => a.status === "declined").length;
  const smnStudents = students.filter((s) => s.branch_id === smn?.id).length;
  const gdStudents = students.filter((s) => s.branch_id === gd?.id).length;
  const maxBranch = Math.max(smnStudents, gdStudents, 1);

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Super Admin Central Dashboard"
      subtitle="Unified oversight of Sani Mai Nagge and Goran Dutse branches"
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Total Students (Both)"
            value={students.length}
            hint="Permanent database records"
            accent="green"
            icon={<Users className="h-5 w-5" />}
          />
          <StatCard
            label="Total Applications"
            value={applications.length}
            hint="Online admission submissions"
            accent="gold"
            icon={<FileCheck2 className="h-5 w-5" />}
          />
          <StatCard
            label="Pending Applications"
            value={pendingApps}
            hint="Awaiting review"
            accent="amber"
            icon={<Clock className="h-5 w-5" />}
          />
          <StatCard
            label="Accepted Applications"
            value={acceptedApps}
            hint="Enrolled students"
            accent="green"
            icon={<CheckCircle2 className="h-5 w-5" />}
          />
          <StatCard
            label="Declined Applications"
            value={declinedApps}
            accent="rose"
            icon={<XCircle className="h-5 w-5" />}
          />
          <StatCard
            label="Sani Mai Nagge Students"
            value={smnStudents}
            hint="Main Branch (SMN)"
            accent="green"
            icon={<Building2 className="h-5 w-5" />}
          />
          <StatCard
            label="Goran Dutse Students"
            value={gdStudents}
            hint="Second Branch (GD)"
            accent="gold"
            icon={<Building2 className="h-5 w-5" />}
          />
          <StatCard
            label="Total Administrators"
            value={`${admins.length} / 11`}
            hint="1 Super • 2 Heads • 8 Asst."
            accent="slate"
            icon={<Shield className="h-5 w-5" />}
          />
        </div>

        {/* Branch comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-5">
            <h2 className="font-display text-lg font-bold text-[#063723]">
              Branch Student Distribution
            </h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm font-semibold mb-1.5">
                  <span className="text-[#063723]">Sani Mai Nagge (Main)</span>
                  <span className="text-[#0b4f32]">{smnStudents}</span>
                </div>
                <div className="h-4 rounded-full bg-emerald-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0b4f32] transition-all"
                    style={{ width: `${(smnStudents / maxBranch) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm font-semibold mb-1.5">
                  <span className="text-[#063723]">Goran Dutse (Second)</span>
                  <span className="text-[#9e7419]">{gdStudents}</span>
                </div>
                <div className="h-4 rounded-full bg-[#fbf6e6] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#c99a2e] transition-all"
                    style={{ width: `${(gdStudents / maxBranch) * 100}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-2">
              <Link
                href="/admin/super/export"
                className="rounded-xl bg-[#0b4f32] px-4 py-2 text-xs font-bold text-white"
              >
                Export All Students
              </Link>
              <Link
                href="/admin/super/reports"
                className="rounded-xl border border-[#c99a2e] bg-[#fbf6e6] px-4 py-2 text-xs font-bold text-[#6b4f10]"
              >
                View Reports
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-emerald-900/10 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#063723]">
                Recent Admission Applications
              </h2>
              <Link
                href="/admin/super/applications"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0b4f32] hover:text-[#9e7419]"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#f4f7f5] text-[11px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">App No.</th>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Branch</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.slice(0, 6).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                        No applications submitted yet.
                      </td>
                    </tr>
                  ) : (
                    applications.slice(0, 6).map((app) => (
                      <tr key={app.id}>
                        <td className="px-5 py-3 font-mono text-xs font-bold text-[#063723]">
                          {app.application_number}
                        </td>
                        <td className="px-5 py-3 font-medium">{app.full_name}</td>
                        <td className="px-5 py-3 text-xs text-slate-600">
                          {app.branch?.short_name ?? "—"}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-500">
                          {formatDate(app.submitted_at)}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${statusBadgeClasses(
                              app.status
                            )}`}
                          >
                            {app.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
