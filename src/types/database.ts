export type AppRole = "super_admin" | "branch_head" | "assistant_admin";
export type AdmissionStatus = "pending" | "accepted" | "declined";
export type BranchSlug = "sani-mai-nagge" | "goran-dutse";
export type BranchCode = "SMN" | "GD";

export interface Branch {
  id: string;
  code: BranchCode;
  slug: BranchSlug;
  name: string;
  short_name: string;
  is_main: boolean;
  address: string;
  phone: string;
  email: string;
  description: string;
  admissions_open: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminProfile {
  id: string;
  username: string;
  full_name: string;
  email: string;
  phone: string;
  role: AppRole;
  branch_id: string | null;
  is_active: boolean;
  must_change_password: boolean;
  last_login_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  branch?: Branch | null;
}

export interface AdmissionApplication {
  id: string;
  application_number: string;
  full_name: string;
  date_of_birth: string;
  previous_school_name: string;
  student_phone: string;
  guardian_phone: string;
  passport_path: string;
  certificate_path: string;
  branch_id: string;
  status: AdmissionStatus;
  decision_note: string | null;
  decided_by: string | null;
  decided_at: string | null;
  idempotency_key: string | null;
  submitted_at: string;
  created_at: string;
  updated_at: string;
  branch?: Pick<Branch, "id" | "code" | "slug" | "name" | "short_name"> | null;
}

export interface StudentRecord {
  id: string;
  student_id: string;
  application_id: string | null;
  application_number: string | null;
  full_name: string;
  date_of_birth: string;
  previous_school_name: string;
  student_phone: string;
  guardian_phone: string;
  passport_path: string | null;
  certificate_path: string | null;
  branch_id: string;
  admission_status: AdmissionStatus;
  application_date: string;
  admission_date: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  branch?: Pick<Branch, "id" | "code" | "slug" | "name" | "short_name"> | null;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  branch_id: string | null;
  image_path: string | null;
  document_path: string | null;
  is_published: boolean;
  publish_date: string;
  expiry_date: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  branch?: Pick<Branch, "id" | "code" | "slug" | "name" | "short_name"> | null;
}

export interface ScreeningDate {
  id: string;
  title: string;
  screening_date: string;
  screening_time: string;
  venue: string;
  instructions: string | null;
  branch_id: string | null;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  branch?: Pick<Branch, "id" | "code" | "slug" | "name" | "short_name"> | null;
}

export interface ActivityLog {
  id: string;
  actor_id: string | null;
  actor_name: string;
  actor_role: AppRole;
  branch_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  student_name: string | null;
  details: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
  branch?: Pick<Branch, "id" | "code" | "slug" | "name" | "short_name"> | null;
}

export interface WebsiteSettings {
  id: number;
  school_name: string;
  arabic_name: string;
  founder_name: string;
  welcome_message: string;
  contact_email: string;
  contact_phone: string;
  facebook_url: string;
  instagram_url: string;
  youtube_url: string;
  whatsapp_number: string;
  admissions_open: boolean;
  updated_at: string;
}

export interface PublicStatusResult {
  application_number: string;
  full_name: string;
  branch_name: string;
  branch_code: BranchCode;
  branch_slug: BranchSlug;
  submitted_at: string;
  status: AdmissionStatus;
  decision_note: string | null;
  screening_title: string | null;
  screening_date: string | null;
  screening_time: string | null;
  screening_venue: string | null;
  screening_instructions: string | null;
}
