import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import {
  buildBranchNav,
  fetchActivityLogs,
  fetchBranches,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ActivityLogsView } from "@/components/admin/ActivityLogsView";
import type { BranchSlug } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function BranchLogsPage({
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

  const logs = await fetchActivityLogs(branch.id, 200);
  const isHead = admin.role === "branch_head" || admin.role === "super_admin";

  return (
    <DashboardShell
      admin={admin}
      navItems={buildBranchNav(slug, isHead)}
      title={`Activity Logs — ${branch.short_name}`}
      subtitle="Immutable audit trail of actions performed inside your branch"
    >
      <ActivityLogsView logs={logs} />
    </DashboardShell>
  );
}
