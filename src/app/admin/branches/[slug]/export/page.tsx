import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import {
  buildBranchNav,
  fetchBranches,
  fetchStudents,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ExportPanel } from "@/components/admin/ExportPanel";
import type { BranchSlug } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function BranchExportPage({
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
      title="Export Student List"
      subtitle={`Download Excel, CSV, or printable PDF registers strictly for ${branch.short_name}`}
    >
      <ExportPanel
        students={students}
        branches={[branch]}
        isSuperAdmin={false}
      />
    </DashboardShell>
  );
}
