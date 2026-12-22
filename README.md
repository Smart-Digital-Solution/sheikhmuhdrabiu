# Muassasatu Sheikh Muhammad Rabiu Littahfizul Quran — Management Portal

Complete, production-ready, multi-branch online admission and student management system combining **both official branches** into one unified Next.js + Supabase PostgreSQL application with strict Role-Based Access Control (RBAC) and Row Level Security (RLS).

## Official Branches (Enforced in Database)

1. **Sani Mai Nagge – Main Branch** (`SMN`, `/apply?branch=sani-mai-nagge`)
2. **Goran Dutse – Second Branch** (`GD`, `/apply?branch=goran-dutse`)

## Administrator Account Structure (Exactly 11 Accounts)

Enforced by PostgreSQL trigger `trg_admin_limits`:

| Level | Role | Count | Access Scope |
| --- | --- | --- | --- |
| Level 1 | `super_admin` | **1** | Both branches, all settings, Branch Heads, exports, all activity logs |
| Level 2 | `branch_head` | **2** (1 per branch) | Assigned branch only + manage their 4 Assistant Admins + delete records |
| Level 3 | `assistant_admin` | **8** (4 per branch) | Assigned branch only (review/accept/decline, add/edit students, announcements, export) |

---

## Tech Stack

- **Frontend / Full-Stack:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 (Green, White & Gold Islamic educational palette)
- **Database:** Supabase PostgreSQL with Row Level Security (RLS)
- **Authentication:** Supabase Auth (Email or Username login, forced first-login password rotation, password reset)
- **File Storage:** Supabase Storage (`student-passports` private, `student-certificates` private, `public-announcements` public)
- **Exports:** Excel (`.xlsx` via `xlsx`), formula-safe CSV, and printable PDF registers
- **Validation:** Zod + server-side file magic-byte verification
- **Hosting:** Vercel

---

## Step-by-Step Setup Guide

### 1. Install Node.js & Project Dependencies

Install **Node.js 20 LTS or newer** from [https://nodejs.org](https://nodejs.org), then inside this project folder run:

```bash
npm install
```

### 2. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. In **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret key` → `SUPABASE_SERVICE_ROLE_KEY` (**NEVER** prefix with `NEXT_PUBLIC_`)

### 3. Run the SQL Migrations

Open **Supabase Dashboard → SQL Editor** and run these two files in order:

1. [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)
2. [`supabase/migrations/002_storage_and_seed.sql`](supabase/migrations/002_storage_and_seed.sql)

This creates:
- All 8 tables (`branches`, `admin_profiles`, `admission_applications`, `students`, `announcements`, `screening_dates`, `activity_logs`, `website_settings`)
- Exact 2-branch and 11-admin triggers
- Atomic ID generators (`MSMR-SMN-2026-0001`, `SMN-2026-0001`)
- Safe public status lookup RPC (`check_admission_status`)
- Atomic acceptance RPC (`decide_admission_application`)
- Full Row Level Security (RLS) policies on tables and storage buckets
- Immutable audit log protection (no UPDATE/DELETE policies)

### 4. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your real Supabase credentials:

```bash
cp .env.example .env.local
```

### 5. Provision the Exact 11 Administrator Accounts

Run the bootstrap script locally (uses `SUPABASE_SERVICE_ROLE_KEY` strictly on your machine):

```bash
node --env-file=.env.local scripts/seed-admins.mjs
```

Save the printed one-time temporary credentials securely and distribute each account individually to its assigned administrator. Every administrator is **forced to change their temporary password on first login**.

### 6. Configure Auth Redirect URLs in Supabase

In **Supabase Dashboard → Authentication → URL Configuration**:
- Set **Site URL** to your production domain (or `http://localhost:3000` locally).
- Add Redirect URLs:
  - `http://localhost:3000/reset-password`
  - `https://your-domain.vercel.app/reset-password`

### 7. Start Locally & Verify Build

```bash
npm run typecheck
npm run lint
npm run build
npm run dev
```

---

## Deploying to Vercel

1. Push this project folder to a private GitHub repository.
2. Import the repository into [https://vercel.com](https://vercel.com).
3. Add the following **Environment Variables** in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your deployed Vercel URL)
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Click **Deploy**.

---

## Backup & Data Protection Procedures

- **Automated Backups:** Enable daily PostgreSQL backups in **Supabase Dashboard → Database → Backups**.
- **Weekly School Exports:** The Super Admin should visit **Export Data** weekly to download an offline `.xlsx` and `.csv` archive of both branches.
- **Deletion Protection:** Assistant Admins cannot delete permanent student records. Super Admin and Branch Heads must confirm deletion dialogs, and every deletion is recorded permanently in `activity_logs`.
- **Restoring Data:** From **Supabase Dashboard → Database → Backups**, pick a snapshot date and restore directly, or restore a `pg_dump` SQL backup into a clean Supabase project.

---

## Pre-Launch Testing Checklist

- [ ] Submit an online admission for **Sani Mai Nagge** and confirm unique `MSMR-SMN-...` number & printable confirmation receipt.
- [ ] Submit an online admission for **Goran Dutse** and confirm unique `MSMR-GD-...` number.
- [ ] Check public status page (`/status`) with both application numbers — confirm zero private phone/DOB/document exposure.
- [ ] Log in as Super Admin using username or email — confirm forced password change on first login and access to all 16 navigation sections.
- [ ] Log in as Sani Mai Nagge Branch Head — confirm redirect to `/admin/branches/sani-mai-nagge` and confirm navigating to `/admin/branches/goran-dutse` redirects back immediately.
- [ ] Log in as Assistant Admin — confirm no access to Assistant Admin Management, cannot delete students, cannot edit screening dates.
- [ ] Accept an application — confirm it creates a permanent `students` record and writes to `activity_logs`.
- [ ] Preview passport photo & graduation certificate inside Review modal via signed URLs.
- [ ] Publish an announcement and screening date — confirm they appear live on `/` and `/announcements`.
- [ ] Export Excel (`.xlsx`), CSV, and printable PDF lists from both Super Admin (both branches combined) and Branch Admin (own branch only).
- [ ] Test password reset flow via `/forgot-password`.
- [ ] Verify mobile responsiveness on Android, iPhone, tablet, and desktop.
