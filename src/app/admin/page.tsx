import { redirect } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import { getDashboardPath } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminIndexPage() {
  const admin = await requireAdminPage();
  redirect(getDashboardPath(admin.role, admin.branch?.slug));
}
