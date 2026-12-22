import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Megaphone,
  Users,
  XCircle,
} from "lucide-react";
import { requireAdminPage } from "@/lib/auth";
import {
  buildBranchNav,
  fetchAnnouncements,
  fetchApplications,
  fetchBranches,
  fetchScreeningDates,
  fetchStudents,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { StatCard } from "@/components/admin/StatCard";
import { formatDate, statusBadgeClasses } from "@/lib/utils";
import type { BranchSlug } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function BranchDashboardOverviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug !== "sani-mai-nagge" && slug !== "goran-dutse") notFound();

  const admin = await requireAdminPage({ branchSlug: slug as BranchSlug });
  const branches = await fetchBranches();
  const branch = branches.find((b) => b.slug === slug);
  if (!branch) notFound();

  const [students, applications, announcements, screeningDates] =
    await Promise.all([
      fetchStudents(branch.id),
      fetchApplications(branch.id),
      fetchAnnouncements(branch.id),
      fetchScreeningDates(branch.id),
    ]);

  const pending = applications.filter((a) => a.status === "pending").length;
  const accepted = applications.filter((a) => a.status === "accepted").length;
  const declined = applications.filter((a) => a.status === "declined").length;
  const isHead = admin.role === "branch_head" || admin.role === "super_admin";

  return (
    <DashboardShell
      admin={admin}
      navItems={buildBranchNav(slug, isHead)}
      title={`${branch.short_name} Dashboard`}
      subtitle={branch.name}
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Total Students"
            value={students.length}
            accent="green"
            icon={<Users className="h-5 w-5" />}
          />
          <StatCard
            label="Pending Applications"
            value={pending}
            accent="amber"
            icon={<Clock className="h-5 w-5" />}
          />
          <StatCard
            label="Accepted Applications"
            value={accepted}
            accent="green"
            icon={<CheckCircle2 className="h-5 w-5" />}
          />
          <StatCard
            label="Declined Applications"
            value={declined}
            accent="rose"
            icon={<XCircle className="h-5 w-5" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl border border-emerald-900/10 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#063723]">
                Recent Applications
              </h2>
              <Link
                href={`/admin/branches/${slug}/applications`}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0b4f32]"
              >
                Review all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#f4f7f5] text-[11px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">App No.</th>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Submitted</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.slice(0, 6).length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                        No applications received for {branch.short_name} yet.
                      </td>
                    </tr>
                  ) : (
                    applications.slice(0, 6).map((app) => (
                      <tr key={app.id}>
                        <td className="px-5 py-3 font-mono text-xs font-bold text-[#063723]">
                          {app.application_number}
                        </td>
                        <td className="px-5 py-3 font-medium">{app.full_name}</td>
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

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#063723] flex items-center gap-2">
                  <Megaphone className="h-4 w-4 text-[#0b4f32]" />
                  Branch Announcements
                </h2>
                <Link
                  href={`/admin/branches/${slug}/announcements`}
                  className="text-xs font-bold text-[#0b4f32]"
                >
                  Manage
                </Link>
              </div>
              {announcements.slice(0, 3).length === 0 ? (
                <p className="text-xs text-slate-500">No announcements yet.</p>
              ) : (
                announcements.slice(0, 3).map((a) => (
                  <div key={a.id} className="rounded-xl bg-[#f8faf8] p-3">
                    <p className="text-xs font-bold text-[#063723]">{a.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {formatDate(a.publish_date)}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-3xl border border-[#c99a2e]/35 bg-[#fbf6e6]/60 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#063723] flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#9e7419]" />
                  Upcoming Screening Dates
                </h2>
                <Link
                  href={`/admin/branches/${slug}/screening`}
                  className="text-xs font-bold text-[#7a5a12]"
                >
                  View
                </Link>
              </div>
              {screeningDates.slice(0, 3).length === 0 ? (
                <p className="text-xs text-slate-600">
                  No screening dates scheduled yet.
                </p>
              ) : (
                screeningDates.slice(0, 3).map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl bg-white p-3 border border-[#c99a2e]/20"
                  >
                    <p className="text-xs font-bold text-[#063723]">{s.title}</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {formatDate(s.screening_date)} &bull; {s.screening_time}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
