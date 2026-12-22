import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import { buildBranchNav, fetchBranches } from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { AddStudentForm } from "@/components/admin/AddStudentForm";
import type { BranchSlug } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function BranchAddStudentPage({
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

  const isHead = admin.role === "branch_head" || admin.role === "super_admin";

  return (
    <DashboardShell
      admin={admin}
      navItems={buildBranchNav(slug, isHead)}
      title="Add New Student"
      subtitle={`Manually enroll a new student into ${branch.short_name}`}
    >
      <AddStudentForm
        branches={[branch]}
        fixedBranchId={branch.id}
        redirectTo={`/admin/branches/${slug}/students`}
      />
    </DashboardShell>
  );
}
