import { requireAdminPage } from "@/lib/auth";
import { SUPER_ADMIN_NAV, fetchBranches, fetchStudents } from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ExportPanel } from "@/components/admin/ExportPanel";

export const dynamic = "force-dynamic";

export default async function SuperAdminExportPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const [branches, students] = await Promise.all([
    fetchBranches(),
    fetchStudents(),
  ]);

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Export Data"
      subtitle="Export student lists from both branches together or individually to Excel, CSV, or PDF"
    >
      <ExportPanel
        students={students}
        branches={branches}
        isSuperAdmin={true}
      />
    </DashboardShell>
  );
}
