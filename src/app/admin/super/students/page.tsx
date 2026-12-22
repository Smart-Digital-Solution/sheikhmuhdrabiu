import { requireAdminPage } from "@/lib/auth";
import { SUPER_ADMIN_NAV, fetchBranches, fetchStudents } from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { StudentsManager } from "@/components/admin/StudentsManager";

export const dynamic = "force-dynamic";

export default async function SuperAdminStudentsPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const [branches, students] = await Promise.all([
    fetchBranches(),
    fetchStudents(),
  ]);

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="All Students (Both Branches)"
      subtitle="Search, view, edit, print, and manage the permanent student database"
    >
      <StudentsManager
        initialStudents={students}
        branches={branches}
        isSuperAdmin={true}
        canDelete={true}
        addStudentHref="/admin/super/students/new"
      />
    </DashboardShell>
  );
}
