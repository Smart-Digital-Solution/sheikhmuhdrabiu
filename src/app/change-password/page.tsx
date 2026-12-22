import { requireAdminPage } from "@/lib/auth";
import { ChangePasswordForm } from "@/components/admin/ChangePasswordForm";

export const dynamic = "force-dynamic";

export default async function ChangePasswordPage() {
  const admin = await requireAdminPage({ allowPasswordChange: true });

  return (
    <div className="min-h-screen islamic-pattern flex items-center justify-center px-4 py-10">
      <ChangePasswordForm
        adminName={admin.full_name}
        isForced={admin.must_change_password}
      />
    </div>
  );
}
