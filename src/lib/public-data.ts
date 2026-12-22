import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  DEFAULT_BRANCHES,
  SCHOOL_INFO,
  isSupabaseConfigured,
} from "@/lib/constants";
import type {
  Announcement,
  Branch,
  ScreeningDate,
  WebsiteSettings,
} from "@/types/database";

export interface PublicSiteData {
  isConfigured: boolean;
  settings: WebsiteSettings;
  branches: Branch[];
  announcements: Announcement[];
  screeningDates: ScreeningDate[];
}

const DEFAULT_SETTINGS: WebsiteSettings = {
  id: 1,
  school_name: SCHOOL_INFO.name,
  arabic_name: SCHOOL_INFO.arabicName,
  founder_name: SCHOOL_INFO.founderName,
  welcome_message:
    "Welcome to the official admission and student management portal of Muassasatu Sheikh Muhammad Rabiu Littahfizul Quran — dedicated to complete Qur'an memorization in one year across our Sani Mai Nagge and Goran Dutse branches.",
  contact_email: SCHOOL_INFO.defaultContactEmail,
  contact_phone: SCHOOL_INFO.defaultContactPhone,
  facebook_url: "",
  instagram_url: "",
  youtube_url: "",
  whatsapp_number: "",
  admissions_open: true,
  updated_at: new Date().toISOString(),
};

export async function loadPublicSiteData(options?: {
  announcementLimit?: number;
  screeningLimit?: number;
}): Promise<PublicSiteData> {
  if (!isSupabaseConfigured()) {
    return {
      isConfigured: false,
      settings: DEFAULT_SETTINGS,
      branches: DEFAULT_BRANCHES.map((b, idx) => ({
        ...b,
        id: `setup-branch-${idx + 1}`,
        created_at: "",
        updated_at: "",
      })),
      announcements: [],
      screeningDates: [],
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const today = new Date().toISOString().slice(0, 10);

    const [settingsRes, branchesRes, announcementsRes, screeningRes] =
      await Promise.all([
        supabase.from("website_settings").select("*").eq("id", 1).maybeSingle(),
        supabase.from("branches").select("*").order("is_main", { ascending: false }),
        supabase
          .from("announcements")
          .select("*, branch:branches(id, code, slug, name, short_name)")
          .eq("is_published", true)
          .lte("publish_date", today)
          .or(`expiry_date.is.null,expiry_date.gte.${today}`)
          .order("publish_date", { ascending: false })
          .limit(options?.announcementLimit ?? 6),
        supabase
          .from("screening_dates")
          .select("*, branch:branches(id, code, slug, name, short_name)")
          .eq("is_published", true)
          .order("screening_date", { ascending: true })
          .limit(options?.screeningLimit ?? 6),
      ]);

    const normalizeBranch = <T extends { branch?: unknown }>(rows: T[] | null) =>
      (rows ?? []).map((row) => ({
        ...row,
        branch: Array.isArray(row.branch) ? row.branch[0] ?? null : row.branch ?? null,
      }));

    return {
      isConfigured: true,
      settings: (settingsRes.data as WebsiteSettings) ?? DEFAULT_SETTINGS,
      branches:
        branchesRes.data && branchesRes.data.length > 0
          ? (branchesRes.data as Branch[])
          : DEFAULT_BRANCHES.map((b, idx) => ({
              ...b,
              id: `setup-branch-${idx + 1}`,
              created_at: "",
              updated_at: "",
            })),
      announcements: normalizeBranch(announcementsRes.data) as Announcement[],
      screeningDates: normalizeBranch(screeningRes.data) as ScreeningDate[],
    };
  } catch (err) {
    console.error("[loadPublicSiteData] Error loading public data:", err);
    return {
      isConfigured: true,
      settings: DEFAULT_SETTINGS,
      branches: DEFAULT_BRANCHES.map((b, idx) => ({
        ...b,
        id: `setup-branch-${idx + 1}`,
        created_at: "",
        updated_at: "",
      })),
      announcements: [],
      screeningDates: [],
    };
  }
}

export function getPublicAnnouncementUrl(path: string | null): string | null {
  if (!path || !process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/public-announcements/${path}`;
}
