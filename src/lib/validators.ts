import { z } from "zod";

const phoneRegex = /^[+]?[0-9\s\-()]{7,20}$/;

export const admissionApplicationSchema = z.object({
  branch_slug: z.enum(["sani-mai-nagge", "goran-dutse"], {
    errorMap: () => ({ message: "Please select a valid school branch." }),
  }),
  full_name: z
    .string()
    .trim()
    .min(3, "Full name must be at least 3 characters.")
    .max(120, "Full name is too long."),
  date_of_birth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please provide a valid date of birth."),
  previous_school_name: z
    .string()
    .trim()
    .min(2, "Please enter the previous school name.")
    .max(160, "Previous school name is too long."),
  student_phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid student phone number."),
  guardian_phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid guardian phone number."),
  idempotency_key: z.string().trim().min(8).max(100).optional(),
});

export const statusLookupSchema = z.object({
  application_number: z
    .string()
    .trim()
    .min(6, "Please enter a valid application number (e.g. MSMR-SMN-2026-0001).")
    .max(40, "Application number is too long.")
    .regex(/^[A-Za-z0-9\-]+$/, "Application number may only contain letters, numbers, and hyphens."),
});

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Please enter your username or email address.")
    .max(160),
  password: z.string().min(6, "Please enter your password.").max(128),
});

export const changePasswordSchema = z
  .object({
    new_password: z
      .string()
      .min(8, "Password must be at least 8 characters long.")
      .max(128)
      .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
      .regex(/[a-z]/, "Password must include at least one lowercase letter.")
      .regex(/[0-9]/, "Password must include at least one number."),
    confirm_password: z.string(),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match.",
    path: ["confirm_password"],
  });

export const studentCreateSchema = z.object({
  full_name: z.string().trim().min(3).max(120),
  date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  previous_school_name: z.string().trim().min(2).max(160),
  student_phone: z.string().trim().regex(phoneRegex, "Invalid student phone number."),
  guardian_phone: z.string().trim().regex(phoneRegex, "Invalid guardian phone number."),
  branch_id: z.string().uuid("Invalid branch ID."),
  admission_status: z.enum(["pending", "accepted", "declined"]).default("accepted"),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const studentUpdateSchema = studentCreateSchema.partial();

export const decisionSchema = z.object({
  decision: z.enum(["accepted", "declined", "pending"]),
  note: z.string().trim().max(500).optional().nullable(),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(3, "Title is required.").max(180),
  content: z.string().trim().min(10, "Announcement content is required.").max(8000),
  branch_id: z.string().uuid().nullable().optional(),
  is_published: z.boolean().default(true),
  publish_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  expiry_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
});

export const screeningSchema = z.object({
  title: z.string().trim().min(3, "Title is required.").max(180),
  screening_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  screening_time: z.string().trim().min(2, "Time is required.").max(60),
  venue: z.string().trim().min(2, "Venue is required.").max(200),
  instructions: z.string().trim().max(2000).nullable().optional(),
  branch_id: z.string().uuid().nullable().optional(),
  is_published: z.boolean().default(true),
});

export const createAdminSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{3,40}$/, "Username must be 3-40 lowercase characters (letters, numbers, ., _, -)."),
  full_name: z.string().trim().min(3).max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().max(25).optional().default(""),
  role: z.enum(["branch_head", "assistant_admin"]),
  branch_id: z.string().uuid("Branch is required."),
  temporary_password: z
    .string()
    .min(8, "Temporary password must be at least 8 characters.")
    .max(128),
});

export const branchUpdateSchema = z.object({
  name: z.string().trim().min(3).max(120).optional(),
  address: z.string().trim().min(3).max(300).optional(),
  phone: z.string().trim().max(40).optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  description: z.string().trim().max(1000).optional(),
  admissions_open: z.boolean().optional(),
});

export const websiteSettingsSchema = z.object({
  school_name: z.string().trim().min(3).max(180),
  arabic_name: z.string().trim().min(2).max(200),
  founder_name: z.string().trim().min(3).max(180),
  welcome_message: z.string().trim().min(10).max(1500),
  contact_email: z.string().trim().email().or(z.literal("")),
  contact_phone: z.string().trim().max(40),
  facebook_url: z.string().trim().url().or(z.literal("")),
  instagram_url: z.string().trim().url().or(z.literal("")),
  youtube_url: z.string().trim().url().or(z.literal("")),
  whatsapp_number: z.string().trim().max(40),
  admissions_open: z.boolean(),
});
