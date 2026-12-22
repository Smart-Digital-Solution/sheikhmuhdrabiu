import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { NavItem } from "@/components/admin/DashboardShell";
import type {
  ActivityLog,
  AdminProfile,
  AdmissionApplication,
  Announcement,
  Branch,
  ScreeningDate,
  StudentRecord,
  WebsiteSettings,
} from "@/types/database";

export const SUPER_ADMIN_NAV: NavItem[] = [
  { label: "Dashboard Overview", href: "/admin/super", icon: "dashboard" },
  { label: "All Students", href: "/admin/super/students", icon: "users" },
  {
    label: "Admission Applications",
    href: "/admin/super/applications",
    icon: "applications",
  },
  {
    label: "Sani Mai Nagge",
    href: "/admin/super/branches/sani-mai-nagge",
    icon: "branch",
  },
  {
    label: "Goran Dutse",
    href: "/admin/super/branches/goran-dutse",
    icon: "branch",
  },
  {
    label: "Branch Management",
    href: "/admin/super/branches",
    icon: "branches",
  },
  {
    label: "Branch Administrators",
    href: "/admin/super/admins",
    icon: "admins",
  },
  { label: "Branch Heads", href: "/admin/super/branch-heads", icon: "heads" },
  {
    label: "Announcements",
    href: "/admin/super/announcements",
    icon: "announcements",
  },
  {
    label: "Screening Dates",
    href: "/admin/super/screening",
    icon: "screening",
  },
  { label: "Student Reports", href: "/admin/super/reports", icon: "reports" },
  { label: "Export Data", href: "/admin/super/export", icon: "export" },
  { label: "Activity Logs", href: "/admin/super/logs", icon: "logs" },
  {
    label: "Website Settings",
    href: "/admin/super/settings",
    icon: "settings",
  },
  {
    label: "Security Settings",
    href: "/admin/super/security",
    icon: "security",
  },
];

export function buildBranchNav(slug: string, isBranchHead: boolean): NavItem[] {
  const base = `/admin/branches/${slug}`;
  const items: NavItem[] = [
    { label: "Overview", href: base, icon: "dashboard" },
    {
      label: "Admission Applications",
      href: `${base}/applications`,
      icon: "applications",
    },
    {
      label: "Accepted Students",
      href: `${base}/accepted`,
      icon: "accepted",
    },
    {
      label: "Pending Students",
      href: `${base}/pending`,
      icon: "pending",
    },
    {
      label: "Declined Applications",
      href: `${base}/declined`,
      icon: "declined",
    },
    { label: "All Students", href: `${base}/students`, icon: "users" },
    {
      label: "Add New Student",
      href: `${base}/students/new`,
      icon: "addStudent",
    },
    {
      label: "Announcements",
      href: `${base}/announcements`,
      icon: "announcements",
    },
    { label: "Screening Dates", href: `${base}/screening`, icon: "screening" },
    { label: "Export Student List", href: `${base}/export`, icon: "export" },
  ];

  if (isBranchHead) {
    items.push({
      label: "Assistant Admins",
      href: `${base}/assistants`,
      icon: "admins",
    });
  }

  items.push(
    { label: "Activity Logs", href: `${base}/logs`, icon: "logs" },
    { label: "Profile Settings", href: `${base}/profile`, icon: "settings" }
  );

  return items;
}

function normBranch<T extends { branch?: unknown }>(rows: T[] | null): T[] {
  return (rows ?? []).map((r) => ({
    ...r,
    branch: Array.isArray(r.branch) ? r.branch[0] ?? null : r.branch ?? null,
  }));
}

export async function fetchBranches(): Promise<Branch[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("branches")
    .select("*")
    .order("is_main", { ascending: false });
  return (data ?? []) as Branch[];
}

export async function fetchStudents(branchId?: string): Promise<StudentRecord[]> {
  const supabase = await createServerSupabaseClient();
  let q = supabase
    .from("students")
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .order("created_at", { ascending: false });
  if (branchId) q = q.eq("branch_id", branchId);
  const { data } = await q;
  return normBranch(data) as StudentRecord[];
}

export async function fetchApplications(
  branchId?: string
): Promise<AdmissionApplication[]> {
  const supabase = await createServerSupabaseClient();
  let q = supabase
    .from("admission_applications")
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .order("submitted_at", { ascending: false });
  if (branchId) q = q.eq("branch_id", branchId);
  const { data } = await q;
  return normBranch(data) as AdmissionApplication[];
}

export async function fetchAnnouncements(
  branchId?: string
): Promise<Announcement[]> {
  const supabase = await createServerSupabaseClient();
  let q = supabase
    .from("announcements")
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .order("created_at", { ascending: false });
  if (branchId) q = q.or(`branch_id.eq.${branchId},branch_id.is.null`);
  const { data } = await q;
  return normBranch(data) as Announcement[];
}

export async function fetchScreeningDates(
  branchId?: string
): Promise<ScreeningDate[]> {
  const supabase = await createServerSupabaseClient();
  let q = supabase
    .from("screening_dates")
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .order("screening_date", { ascending: true });
  if (branchId) q = q.or(`branch_id.eq.${branchId},branch_id.is.null`);
  const { data } = await q;
  return normBranch(data) as ScreeningDate[];
}

export async function fetchActivityLogs(
  branchId?: string,
  limit = 150
): Promise<ActivityLog[]> {
  const supabase = await createServerSupabaseClient();
  let q = supabase
    .from("activity_logs")
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (branchId) q = q.eq("branch_id", branchId);
  const { data } = await q;
  return normBranch(data) as ActivityLog[];
}

export async function fetchAdminAccounts(options?: {
  branchId?: string;
  role?: "branch_head" | "assistant_admin";
}): Promise<AdminProfile[]> {
  const adminClient = createAdminSupabaseClient();
  let q = adminClient
    .from("admin_profiles")
    .select(
      "id, username, full_name, email, phone, role, branch_id, is_active, must_change_password, last_login_at, created_by, created_at, updated_at, branch:branches(id, code, slug, name, short_name)"
    )
    .order("created_at", { ascending: true });
  if (options?.branchId) q = q.eq("branch_id", options.branchId);
  if (options?.role) q = q.eq("role", options.role);
  const { data } = await q;
  return normBranch(data) as AdminProfile[];
}

export async function fetchWebsiteSettings(): Promise<WebsiteSettings> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("website_settings")
    .select("*")
    .eq("id", 1)
    .single();
  return data as WebsiteSettings;
}
