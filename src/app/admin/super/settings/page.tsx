import { requireAdminPage } from "@/lib/auth";
import { SUPER_ADMIN_NAV, fetchWebsiteSettings } from "@/lib/admin-data";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { WebsiteSettingsForm } from "@/components/admin/WebsiteSettingsForm";

export const dynamic = "force-dynamic";

export default async function SuperAdminSettingsPage() {
  const admin = await requireAdminPage({ superAdminOnly: true });
  const settings = await fetchWebsiteSettings();

  return (
    <DashboardShell
      admin={admin}
      navItems={SUPER_ADMIN_NAV}
      title="Website Settings"
      subtitle="Configure school identity, contact info, social links, and global admission availability"
    >
      <WebsiteSettingsForm initialSettings={settings} />
    </DashboardShell>
  );
}
