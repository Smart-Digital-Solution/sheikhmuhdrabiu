import type { AppRole, BranchSlug } from "@/types/database";

export const SCHOOL_INFO = {
  name: "Muassasatu Sheikh Muhammad Rabiu Littahfizul Quran",
  shortName: "MSMR Tahfizul Quran",
  portalName: "Muassasatu Sheikh Muhammad Rabiu Littahfizul Quran Management Portal",
  arabicName: "مؤسسة الشيخ محمد الرابع لتحفيظ القرآن في عام واحد",
  arabicTagline: "إنه لقرآن كريم",
  arabicFounder: "أسسها المرحوم الشيخ الدكتور خليفة إسحاق رابع رحمه الله",
  founderName: "Late Sheikh Dr. Khalifa Ishaq Rabiu (Rahimahullah)",
  motto: "Complete Qur'an Memorization in One Year with Excellence, Tajweed & Tarbiyah",
  logoPath: "/images/school-logo.jpg",
  founderImagePath: "/images/founder-portrait.jpg",
  defaultContactEmail: "info@msmr-quran.edu.ng",
  defaultContactPhone: "+234 800 000 0000",
} as const;

export const DEFAULT_BRANCHES = [
  {
    code: "SMN" as const,
    slug: "sani-mai-nagge" as BranchSlug,
    name: "Sani Mai Nagge – Main Branch",
    short_name: "Sani Mai Nagge",
    is_main: true,
    address: "Sani Mai Nagge, Gwale Local Government Area, Kano State, Nigeria",
    phone: "+234 800 000 0001",
    email: "sanimainagge@msmr-quran.edu.ng",
    description:
      "Our founding flagship campus offering intensive one-year Qur'an memorization (Tahfiz), Tajweed mastery, Islamic character tarbiyah, and structured supervision under experienced Huffaz.",
    admissions_open: true,
  },
  {
    code: "GD" as const,
    slug: "goran-dutse" as BranchSlug,
    name: "Goran Dutse – Second Branch",
    short_name: "Goran Dutse",
    is_main: false,
    address: "Goran Dutse, Gwale Local Government Area, Kano State, Nigeria",
    phone: "+234 800 000 0002",
    email: "gorandutse@msmr-quran.edu.ng",
    description:
      "Our dedicated second campus upholding the same distinguished curriculum, one-year memorization discipline, spiritual nurturing, and unified academic standards of the Main Branch.",
    admissions_open: true,
  },
];

export const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: "Super Admin",
  branch_head: "Branch Head",
  assistant_admin: "Assistant Admin",
};

export const ADMIN_QUOTAS = {
  TOTAL: 11,
  SUPER_ADMIN: 1,
  BRANCH_HEAD_PER_BRANCH: 1,
  ASSISTANT_PER_BRANCH: 4,
} as const;

export const ALLOWED_PASSPORT_TYPES = ["image/jpeg", "image/jpg", "image/png"];
export const ALLOWED_CERTIFICATE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "application/pdf",
];
export const MAX_PASSPORT_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_CERTIFICATE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_ANNOUNCEMENT_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function getDashboardPath(
  role: AppRole,
  branchSlug?: string | null
): string {
  if (role === "super_admin") {
    return "/admin/super";
  }
  if (branchSlug === "sani-mai-nagge" || branchSlug === "goran-dutse") {
    return `/admin/branches/${branchSlug}`;
  }
  return "/login";
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project-ref")
  );
}

export function isServiceRoleConfigured(): boolean {
  return Boolean(
    isSupabaseConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase-service-role-key")
  );
}
