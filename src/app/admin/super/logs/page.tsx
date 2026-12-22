import { requireAdminPage } from "@/lib/auth";
import { SUPER_ADMIN_NAV, fetchActivityLogs } from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ActivityLogsView } from "@/components/admin/ActivityLogsView";

export const dynamic = "force-dynamic";

export default async function SuperAdminLogsPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const logs = await fetchActivityLogs(undefined, 250);

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="System Activity Logs"
      subtitle="Complete audit trail of administrative actions across both branches"
    >
      <ActivityLogsView logs={logs} />
    </DashboardShell>
  );
}
