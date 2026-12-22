import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import {
  buildBranchNav,
  fetchApplications,
  fetchBranches,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ApplicationsManager } from "@/components/admin/ApplicationsManager";
import type { BranchSlug } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function BranchDeclinedPage({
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

  const applications = await fetchApplications(branch.id);
  const isHead = admin.role === "branch_head" || admin.role === "super_admin";

  return (
    <DashboardShell
      admin={admin}
      navItems={buildBranchNav(slug, isHead)}
      title="Declined Applications"
      subtitle={`Declined records for ${branch.short_name}`}
    >
      <ApplicationsManager
        initialApplications={applications}
        branches={[branch]}
        isSuperAdmin={false}
        initialStatusFilter="declined"
      />
    </DashboardShell>
  );
}
