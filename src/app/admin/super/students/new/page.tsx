import { requireAdminPage } from "@/lib/auth";
import { SUPER_ADMIN_NAV, fetchBranches } from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { AddStudentForm } from "@/components/admin/AddStudentForm";

export const dynamic = "force-dynamic";

export default async function SuperAdminAddStudentPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const branches = await fetchBranches();

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Add New Student"
      subtitle="Manually enroll a student into either official branch"
    >
      <AddStudentForm branches={branches} redirectTo="/admin/super/students" />
    </DashboardShell>
  );
}
