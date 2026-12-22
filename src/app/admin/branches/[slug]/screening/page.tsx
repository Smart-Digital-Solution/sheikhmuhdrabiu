import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import {
  buildBranchNav,
  fetchBranches,
  fetchScreeningDates,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ScreeningManager } from "@/components/admin/ScreeningManager";
import type { BranchSlug } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function BranchScreeningPage({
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

  const dates = await fetchScreeningDates(branch.id);
  const isHead = admin.role === "branch_head" || admin.role === "super_admin";

  return (
    <DashboardShell
      admin={admin}
      navItems={buildBranchNav(slug, isHead)}
      title={`Screening Dates — ${branch.short_name}`}
      subtitle={
        isHead
          ? "Upload and manage screening and examination dates for your branch"
          : "View published screening and examination schedules for your branch"
      }
    >
      <ScreeningManager
        initialDates={dates}
        branches={[branch]}
        isSuperAdmin={false}
        canEdit={isHead}
      />
    </DashboardShell>
  );
}
