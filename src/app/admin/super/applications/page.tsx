import { requireAdminPage } from "@/lib/auth";
import {
  SUPER_ADMIN_NAV,
  fetchApplications,
  fetchBranches,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ApplicationsManager } from "@/components/admin/ApplicationsManager";

export const dynamic = "force-dynamic";

export default async function SuperAdminApplicationsPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const [branches, applications] = await Promise.all([
    fetchBranches(),
    fetchApplications(),
  ]);

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Admission Applications"
      subtitle="Review, verify documents, accept, or decline applications across both branches"
    >
      <ApplicationsManager
        initialApplications={applications}
        branches={branches}
        isSuperAdmin={true}
      />
    </DashboardShell>
  );
}
