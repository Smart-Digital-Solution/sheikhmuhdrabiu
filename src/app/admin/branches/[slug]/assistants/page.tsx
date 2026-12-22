import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import {
  buildBranchNav,
  fetchAdminAccounts,
  fetchBranches,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { AdminsManager } from "@/components/admin/AdminsManager";
import type { BranchSlug } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function BranchAssistantsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug !== "sani-mai-nagge" && slug !== "goran-dutse") notFound();

  // STRICT: Only Branch Head of this branch or Super Admin may access
  const admin = await requireAdminPage({
    branchSlug: slug as BranchSlug,
    branchHeadOnly: true,
  });
  const branches = await fetchBranches();
  const branch = branches.find((b) => b.slug === slug);
  if (!branch) notFound();

  const assistants = await fetchAdminAccounts({
    branchId: branch.id,
    role: "assistant_admin",
  });

  return (
    <DashboardShell
      admin={admin}
      navItems={buildBranchNav(slug, true)}
      title={`Assistant Admins — ${branch.short_name}`}
      subtitle="Manage up to exactly 4 Assistant Administrator accounts for your branch"
    >
      <AdminsManager
        initialAdmins={assistants}
        branches={[branch]}
        isSuperAdmin={false}
        fixedBranchId={branch.id}
        onlyRole="assistant_admin"
      />
    </DashboardShell>
  );
}
