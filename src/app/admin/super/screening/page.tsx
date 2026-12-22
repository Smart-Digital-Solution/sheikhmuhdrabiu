import { requireAdminPage } from "@/lib/auth";
import {
  SUPER_ADMIN_NAV,
  fetchBranches,
  fetchScreeningDates,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ScreeningManager } from "@/components/admin/ScreeningManager";

export const dynamic = "force-dynamic";

export default async function SuperAdminScreeningPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const [branches, dates] = await Promise.all([
    fetchBranches(),
    fetchScreeningDates(),
  ]);

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Screening & Examination Dates"
      subtitle="Schedule and publish screening dates, times, and venues across branches"
    >
      <ScreeningManager
        initialDates={dates}
        branches={branches}
        isSuperAdmin={true}
        canEdit={true}
      />
    </DashboardShell>
  );
}
