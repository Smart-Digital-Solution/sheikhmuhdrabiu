import { requireAdminPage } from "@/lib/auth";
import {
  SUPER_ADMIN_NAV,
  fetchAdminAccounts,
  fetchBranches,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { AdminsManager } from "@/components/admin/AdminsManager";

export const dynamic = "force-dynamic";

export default async function SuperAdminBranchHeadsPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const [branches, admins] = await Promise.all([
    fetchBranches(),
    fetchAdminAccounts({ role: "branch_head" }),
  ]);

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Branch Heads"
      subtitle="Only the Super Admin can appoint, replace, or deactivate Branch Heads"
    >
      <AdminsManager
        initialAdmins={admins}
        branches={branches}
        isSuperAdmin={true}
        onlyRole="branch_head"
      />
    </DashboardShell>
  );
}
