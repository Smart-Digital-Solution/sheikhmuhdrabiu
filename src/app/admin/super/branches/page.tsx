import { requireAdminPage } from "@/lib/auth";
import { SUPER_ADMIN_NAV, fetchBranches } from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { BranchesManager } from "@/components/admin/BranchesManager";

export const dynamic = "force-dynamic";

export default async function SuperAdminBranchesPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const branches = await fetchBranches();

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Branch Management"
      subtitle="Manage details, contact info, and admission availability for both branches"
    >
      <BranchesManager initialBranches={branches} />
    </DashboardShell>
  );
}
