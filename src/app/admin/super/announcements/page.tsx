import { requireAdminPage } from "@/lib/auth";
import {
  SUPER_ADMIN_NAV,
  fetchAnnouncements,
  fetchBranches,
} from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { AnnouncementsManager } from "@/components/admin/AnnouncementsManager";

export const dynamic = "force-dynamic";

export default async function SuperAdminAnnouncementsPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const [branches, announcements] = await Promise.all([
    fetchBranches(),
    fetchAnnouncements(),
  ]);

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Announcements Management"
      subtitle="Publish announcements for Sani Mai Nagge, Goran Dutse, or both branches"
    >
      <AnnouncementsManager
        initialAnnouncements={announcements}
        branches={branches}
        isSuperAdmin={true}
      />
    </DashboardShell>
  );
}
