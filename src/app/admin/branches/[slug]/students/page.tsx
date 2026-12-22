import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import {
  buildBranchNav,
  fetchBranches,
  fetchStudents,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { StudentsManager } from "@/components/admin/StudentsManager";
import type { BranchSlug } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function BranchStudentsPage({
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

  const students = await fetchStudents(branch.id);
  const isHead = admin.role === "branch_head" || admin.role === "super_admin";

  return (
    <DashboardShell
      admin={admin}
      navItems={buildBranchNav(slug, isHead)}
      title={`All Students — ${branch.short_name}`}
      subtitle="Search, view, edit, and manage student records strictly within your branch"
    >
      <StudentsManager
        initialStudents={students}
        branches={[branch]}
        isSuperAdmin={false}
        canDelete={isHead}
        addStudentHref={`/admin/branches/${slug}/students/new`}
      />
    </DashboardShell>
  );
}
