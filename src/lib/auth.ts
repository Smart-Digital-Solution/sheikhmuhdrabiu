import "server-only";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getDashboardPath, isSupabaseConfigured } from "@/lib/constants";
import type { AdminProfile, BranchSlug } from "@/types/database";

export async function getCurrentAdmin(): Promise<AdminProfile | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("admin_profiles")
    .select(
      "id, username, full_name, email, phone, role, branch_id, is_active, must_change_password, last_login_at, created_by, created_at, updated_at, branch:branches(id, code, slug, name, short_name, is_main, address, phone, email, description, admissions_open, created_at, updated_at)"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile || !profile.is_active) {
    return null;
  }

  // Supabase returns joined single FK as object or array depending on typing
  const normalizedBranch = Array.isArray(profile.branch)
    ? profile.branch[0] ?? null
    : profile.branch ?? null;

  return {
    ...profile,
    branch: normalizedBranch,
  } as AdminProfile;
}

export async function requireAdminPage(options?: {
  superAdminOnly?: boolean;
  branchSlug?: BranchSlug;
  branchHeadOnly?: boolean;
  allowPasswordChange?: boolean;
}): Promise<AdminProfile> {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/login");
  }

  if (admin.must_change_password && !options?.allowPasswordChange) {
    redirect("/change-password");
  }

  if (options?.superAdminOnly && admin.role !== "super_admin") {
    redirect(getDashboardPath(admin.role, admin.branch?.slug));
  }

  if (options?.branchSlug) {
    if (
      admin.role !== "super_admin" &&
      admin.branch?.slug !== options.branchSlug
    ) {
      redirect(getDashboardPath(admin.role, admin.branch?.slug));
    }
  }

  if (
    options?.branchHeadOnly &&
    admin.role !== "super_admin" &&
    admin.role !== "branch_head"
  ) {
    redirect(getDashboardPath(admin.role, admin.branch?.slug));
  }

  return admin;
}

export function canAdminAccessBranch(
  admin: AdminProfile,
  branchId: string | null | undefined
): boolean {
  if (admin.role === "super_admin") return true;
  if (!branchId) return false;
  return admin.branch_id === branchId;
}

export function canAdminManageBranch(
  admin: AdminProfile,
  branchSlug: string
): boolean {
  if (admin.role === "super_admin") return true;
  return admin.branch?.slug === branchSlug;
}
