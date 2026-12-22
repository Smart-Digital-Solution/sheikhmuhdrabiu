import { requireAdminPage } from "@/lib/auth";
import {
  SUPER_ADMIN_NAV,
  fetchAdminAccounts,
  fetchBranches,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { AdminsManager } from "@/components/admin/AdminsManager";

export const dynamic = "force-dynamic";

export default async function SuperAdminAdminsPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const [branches, admins] = await Promise.all([
    fetchBranches(),
    fetchAdminAccounts(),
  ]);

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Branch Administrators (All 11 Accounts)"
      subtitle="Manage Super Admin, Branch Heads, and Assistant Admin accounts"
    >
      <AdminsManager
        initialAdmins={admins}
        branches={branches}
        isSuperAdmin={true}
      />
    </DashboardShell>
  );
}
