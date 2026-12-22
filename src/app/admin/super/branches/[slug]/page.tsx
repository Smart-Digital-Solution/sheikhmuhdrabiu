import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import {
  SUPER_ADMIN_NAV,
  fetchApplications,
  fetchBranches,
  fetchStudents,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { StatCard } from "@/components/admin/StatCard";
import { ApplicationsManager } from "@/components/admin/ApplicationsManager";
import { Users, Clock, CheckCircle2, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SuperAdminSingleBranchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const { slug } = await params;
  const branches = await fetchBranches();
  const branch = branches.find((b) => b.slug === slug);
  if (!branch) notFound();

  const [students, applications] = await Promise.all([
    fetchStudents(branch.id),
    fetchApplications(branch.id),
  ]);

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title={branch.name}
      subtitle={`Central Super Admin oversight for ${branch.short_name} (${branch.code})`}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Students"
            value={students.length}
            accent="green"
            icon={<Users className="h-5 w-5" />}
          />
          <StatCard
            label="Pending Apps"
            value={applications.filter((a) => a.status === "pending").length}
            accent="amber"
            icon={<Clock className="h-5 w-5" />}
          />
          <StatCard
            label="Accepted Apps"
            value={applications.filter((a) => a.status === "accepted").length}
            accent="green"
            icon={<CheckCircle2 className="h-5 w-5" />}
          />
          <StatCard
            label="Declined Apps"
            value={applications.filter((a) => a.status === "declined").length}
            accent="rose"
            icon={<XCircle className="h-5 w-5" />}
          />
        </div>

        <ApplicationsManager
          initialApplications={applications}
          branches={branches}
          isSuperAdmin={false}
        />
      </div>
    </DashboardShell>
  );
}
