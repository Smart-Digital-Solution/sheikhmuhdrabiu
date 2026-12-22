-- ==============================================================================
-- MUASSASATU SHEIKH MUHAMMAD RABIU LITTAHFIZUL QURAN
-- Migration 001: Core Schema, Functions, Triggers & Row Level Security (RLS)
-- ==============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ------------------------------------------------------------------------------
-- 1. ENUMS
-- ------------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE public.app_role AS ENUM ('super_admin', 'branch_head', 'assistant_admin');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'admission_status') THEN
    CREATE TYPE public.admission_status AS ENUM ('pending', 'accepted', 'declined');
  END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 2. UPDATED_AT TRIGGER HELPER
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ------------------------------------------------------------------------------
-- 3. BRANCHES TABLE (EXACTLY TWO BRANCHES)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE CHECK (code IN ('SMN', 'GD')),
  slug TEXT NOT NULL UNIQUE CHECK (slug IN ('sani-mai-nagge', 'goran-dutse')),
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  is_main BOOLEAN NOT NULL DEFAULT FALSE,
  address TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  admissions_open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.enforce_two_branches_only()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF (SELECT COUNT(*) FROM public.branches) >= 2 THEN
    RAISE EXCEPTION 'This institution is strictly limited to exactly two branches (Sani Mai Nagge and Goran Dutse).';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_branches_limit ON public.branches;
CREATE TRIGGER trg_branches_limit
  BEFORE INSERT ON public.branches
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_two_branches_only();

DROP TRIGGER IF EXISTS trg_branches_updated_at ON public.branches;
CREATE TRIGGER trg_branches_updated_at
  BEFORE UPDATE ON public.branches
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 4. ADMIN PROFILES TABLE (EXACTLY 11 ACCOUNTS: 1 SUPER, 2 HEADS, 8 ASSISTANTS)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9._-]{3,40}$'),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '',
  role public.app_role NOT NULL,
  branch_id UUID REFERENCES public.branches(id) ON DELETE RESTRICT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_role_branch_alignment CHECK (
    (role = 'super_admin' AND branch_id IS NULL) OR
    (role IN ('branch_head', 'assistant_admin') AND branch_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_admin_profiles_role ON public.admin_profiles(role);
CREATE INDEX IF NOT EXISTS idx_admin_profiles_branch ON public.admin_profiles(branch_id);

CREATE OR REPLACE FUNCTION public.enforce_admin_account_limits()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_super_count INT;
  v_head_count INT;
  v_assistant_count INT;
  v_total_count INT;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT COUNT(*) INTO v_total_count FROM public.admin_profiles;
    IF v_total_count >= 11 THEN
      RAISE EXCEPTION 'Maximum administrator account limit reached (11 total accounts).';
    END IF;
  END IF;

  IF NEW.role = 'super_admin' THEN
    SELECT COUNT(*) INTO v_super_count
    FROM public.admin_profiles
    WHERE role = 'super_admin' AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);
    IF v_super_count >= 1 THEN
      RAISE EXCEPTION 'Only exactly 1 Super Admin account is permitted.';
    END IF;
  ELSIF NEW.role = 'branch_head' THEN
    SELECT COUNT(*) INTO v_head_count
    FROM public.admin_profiles
    WHERE role = 'branch_head'
      AND branch_id = NEW.branch_id
      AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);
    IF v_head_count >= 1 THEN
      RAISE EXCEPTION 'Each branch is strictly limited to exactly 1 Branch Head account.';
    END IF;
  ELSIF NEW.role = 'assistant_admin' THEN
    SELECT COUNT(*) INTO v_assistant_count
    FROM public.admin_profiles
    WHERE role = 'assistant_admin'
      AND branch_id = NEW.branch_id
      AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);
    IF v_assistant_count >= 4 THEN
      RAISE EXCEPTION 'Each branch is strictly limited to exactly 4 Assistant Admin accounts.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_admin_limits ON public.admin_profiles;
CREATE TRIGGER trg_admin_limits
  BEFORE INSERT OR UPDATE OF role, branch_id ON public.admin_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_admin_account_limits();

DROP TRIGGER IF EXISTS trg_admin_profiles_updated_at ON public.admin_profiles;
CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 5. ADMISSION APPLICATIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admission_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_number TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  previous_school_name TEXT NOT NULL,
  student_phone TEXT NOT NULL,
  guardian_phone TEXT NOT NULL,
  passport_path TEXT NOT NULL,
  certificate_path TEXT NOT NULL,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE RESTRICT,
  status public.admission_status NOT NULL DEFAULT 'pending',
  decision_note TEXT,
  decided_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  decided_at TIMESTAMPTZ,
  idempotency_key TEXT UNIQUE,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_applications_branch_status ON public.admission_applications(branch_id, status);
CREATE INDEX IF NOT EXISTS idx_applications_submitted ON public.admission_applications(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_number ON public.admission_applications(application_number);

DROP TRIGGER IF EXISTS trg_applications_updated_at ON public.admission_applications;
CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON public.admission_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 6. STUDENTS TABLE (PERMANENT STUDENT DATABASE)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id TEXT NOT NULL UNIQUE,
  application_id UUID UNIQUE REFERENCES public.admission_applications(id) ON DELETE SET NULL,
  application_number TEXT UNIQUE,
  full_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  previous_school_name TEXT NOT NULL,
  student_phone TEXT NOT NULL,
  guardian_phone TEXT NOT NULL,
  passport_path TEXT,
  certificate_path TEXT,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE RESTRICT,
  admission_status public.admission_status NOT NULL DEFAULT 'accepted',
  application_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  admission_date TIMESTAMPTZ,
  notes TEXT,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_students_branch_status ON public.students(branch_id, admission_status);
CREATE INDEX IF NOT EXISTS idx_students_full_name ON public.students(full_name);
CREATE INDEX IF NOT EXISTS idx_students_student_id ON public.students(student_id);

DROP TRIGGER IF EXISTS trg_students_updated_at ON public.students;
CREATE TRIGGER trg_students_updated_at
  BEFORE UPDATE ON public.students
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 7. ANNOUNCEMENTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  branch_id UUID REFERENCES public.branches(id) ON DELETE CASCADE, -- NULL = Both branches (Super Admin only)
  image_path TEXT,
  document_path TEXT,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_announcements_public ON public.announcements(is_published, publish_date DESC);
CREATE INDEX IF NOT EXISTS idx_announcements_branch ON public.announcements(branch_id);

DROP TRIGGER IF EXISTS trg_announcements_updated_at ON public.announcements;
CREATE TRIGGER trg_announcements_updated_at
  BEFORE UPDATE ON public.announcements
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 8. SCREENING & EXAMINATION DATES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.screening_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  screening_date DATE NOT NULL,
  screening_time TEXT NOT NULL,
  venue TEXT NOT NULL,
  instructions TEXT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE CASCADE, -- NULL = Both branches (Super Admin only)
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_screening_public ON public.screening_dates(is_published, screening_date ASC);
CREATE INDEX IF NOT EXISTS idx_screening_branch ON public.screening_dates(branch_id);

DROP TRIGGER IF EXISTS trg_screening_updated_at ON public.screening_dates;
CREATE TRIGGER trg_screening_updated_at
  BEFORE UPDATE ON public.screening_dates
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 9. ACTIVITY LOGS TABLE (IMMUTABLE AUDIT TRAIL)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  actor_role public.app_role NOT NULL,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  student_name TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_branch ON public.activity_logs(branch_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs(created_at DESC);

-- ------------------------------------------------------------------------------
-- 10. WEBSITE SETTINGS TABLE (SINGLETON CONFIGURATION)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  school_name TEXT NOT NULL DEFAULT 'Muassasatu Sheikh Muhammad Rabiu Littahfizul Quran',
  arabic_name TEXT NOT NULL DEFAULT 'مؤسسة الشيخ محمد الرابع لتحفيظ القرآن في عام واحد',
  founder_name TEXT NOT NULL DEFAULT 'Late Sheikh Dr. Khalifa Ishaq Rabiu (Rahimahullah)',
  welcome_message TEXT NOT NULL DEFAULT 'Welcome to the official admission and management portal of Muassasatu Sheikh Muhammad Rabiu Littahfizul Quran — dedicated to complete Qur''an memorization in one year across our Sani Mai Nagge and Goran Dutse branches.',
  contact_email TEXT NOT NULL DEFAULT 'info@msmr-quran.edu.ng',
  contact_phone TEXT NOT NULL DEFAULT '+234 800 000 0000',
  facebook_url TEXT NOT NULL DEFAULT '',
  instagram_url TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL DEFAULT '',
  whatsapp_number TEXT NOT NULL DEFAULT '',
  admissions_open BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_website_settings_updated_at ON public.website_settings;
CREATE TRIGGER trg_website_settings_updated_at
  BEFORE UPDATE ON public.website_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 11. NUMBER SEQUENCES & ATOMIC ID GENERATORS
-- ------------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.seq_app_smn START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_app_gd START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_student_smn START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_student_gd START 1;

CREATE OR REPLACE FUNCTION public.generate_application_number(p_branch_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seq BIGINT;
  v_year TEXT := TO_CHAR(NOW(), 'YYYY');
BEGIN
  IF p_branch_code = 'SMN' THEN
    v_seq := NEXTVAL('public.seq_app_smn');
  ELSIF p_branch_code = 'GD' THEN
    v_seq := NEXTVAL('public.seq_app_gd');
  ELSE
    RAISE EXCEPTION 'Invalid branch code: %', p_branch_code;
  END IF;
  RETURN 'MSMR-' || p_branch_code || '-' || v_year || '-' || LPAD(v_seq::TEXT, 4, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_student_id(p_branch_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seq BIGINT;
  v_year TEXT := TO_CHAR(NOW(), 'YYYY');
BEGIN
  IF p_branch_code = 'SMN' THEN
    v_seq := NEXTVAL('public.seq_student_smn');
  ELSIF p_branch_code = 'GD' THEN
    v_seq := NEXTVAL('public.seq_student_gd');
  ELSE
    RAISE EXCEPTION 'Invalid branch code: %', p_branch_code;
  END IF;
  RETURN p_branch_code || '-' || v_year || '-' || LPAD(v_seq::TEXT, 4, '0');
END;
$$;

-- ------------------------------------------------------------------------------
-- 12. RLS AUTHORIZATION HELPERS (SECURITY DEFINER)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE id = auth.uid() AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.current_admin_role()
RETURNS public.app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.admin_profiles
  WHERE id = auth.uid() AND is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_admin_branch_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT branch_id FROM public.admin_profiles
  WHERE id = auth.uid() AND is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_admin_role() = 'super_admin', FALSE);
$$;

CREATE OR REPLACE FUNCTION public.is_branch_head_of(target_branch_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
      AND role = 'branch_head'
      AND branch_id = target_branch_id
  );
$$;

CREATE OR REPLACE FUNCTION public.can_access_branch(target_branch_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_super_admin() OR (
    public.is_active_admin() AND public.current_admin_branch_id() = target_branch_id
  );
$$;

-- ------------------------------------------------------------------------------
-- 13. PUBLIC SAFE ADMISSION STATUS CHECK RPC (NO PRIVATE DATA EXPOSED)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.check_admission_status(p_application_number TEXT)
RETURNS TABLE (
  application_number TEXT,
  full_name TEXT,
  branch_name TEXT,
  branch_code TEXT,
  branch_slug TEXT,
  submitted_at TIMESTAMPTZ,
  status public.admission_status,
  decision_note TEXT,
  screening_title TEXT,
  screening_date DATE,
  screening_time TEXT,
  screening_venue TEXT,
  screening_instructions TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean TEXT := UPPER(TRIM(p_application_number));
BEGIN
  IF LENGTH(v_clean) < 6 OR LENGTH(v_clean) > 40 THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    a.application_number,
    a.full_name,
    b.name AS branch_name,
    b.code AS branch_code,
    b.slug AS branch_slug,
    a.submitted_at,
    a.status,
    a.decision_note,
    s.title AS screening_title,
    s.screening_date,
    s.screening_time,
    s.venue AS screening_venue,
    s.instructions AS screening_instructions
  FROM public.admission_applications a
  JOIN public.branches b ON b.id = a.branch_id
  LEFT JOIN LATERAL (
    SELECT sd.title, sd.screening_date, sd.screening_time, sd.venue, sd.instructions
    FROM public.screening_dates sd
    WHERE sd.is_published = TRUE
      AND (sd.branch_id = a.branch_id OR sd.branch_id IS NULL)
      AND sd.screening_date >= CURRENT_DATE
    ORDER BY sd.screening_date ASC
    LIMIT 1
  ) s ON TRUE
  WHERE UPPER(a.application_number) = v_clean
  LIMIT 1;
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_admission_status(TEXT) TO anon, authenticated;

-- ------------------------------------------------------------------------------
-- 14. ATOMIC APPLICATION DECISION RPC
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.decide_admission_application(
  p_application_id UUID,
  p_decision public.admission_status,
  p_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app public.admission_applications%ROWTYPE;
  v_branch public.branches%ROWTYPE;
  v_student public.students%ROWTYPE;
  v_actor public.admin_profiles%ROWTYPE;
  v_student_code TEXT;
BEGIN
  IF p_decision NOT IN ('accepted', 'declined', 'pending') THEN
    RAISE EXCEPTION 'Invalid admission decision.';
  END IF;

  SELECT * INTO v_actor
  FROM public.admin_profiles
  WHERE id = auth.uid() AND is_active = TRUE;

  IF v_actor.id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: Active administrator account required.';
  END IF;

  SELECT * INTO v_app
  FROM public.admission_applications
  WHERE id = p_application_id
  FOR UPDATE;

  IF v_app.id IS NULL THEN
    RAISE EXCEPTION 'Application not found.';
  END IF;

  IF v_actor.role <> 'super_admin' AND v_actor.branch_id <> v_app.branch_id THEN
    RAISE EXCEPTION 'Forbidden: You cannot access applications from another branch.';
  END IF;

  SELECT * INTO v_branch FROM public.branches WHERE id = v_app.branch_id;

  UPDATE public.admission_applications
  SET status = p_decision,
      decision_note = NULLIF(TRIM(COALESCE(p_note, '')), ''),
      decided_by = v_actor.id,
      decided_at = NOW()
  WHERE id = v_app.id;

  IF p_decision = 'accepted' THEN
    SELECT * INTO v_student FROM public.students WHERE application_id = v_app.id;
    IF v_student.id IS NULL THEN
      v_student_code := public.generate_student_id(v_branch.code);
      INSERT INTO public.students (
        student_id, application_id, application_number, full_name,
        date_of_birth, previous_school_name, student_phone, guardian_phone,
        passport_path, certificate_path, branch_id, admission_status,
        application_date, admission_date, notes, created_by
      ) VALUES (
        v_student_code, v_app.id, v_app.application_number, v_app.full_name,
        v_app.date_of_birth, v_app.previous_school_name, v_app.student_phone, v_app.guardian_phone,
        v_app.passport_path, v_app.certificate_path, v_app.branch_id, 'accepted',
        v_app.submitted_at, NOW(), NULLIF(TRIM(COALESCE(p_note, '')), ''), v_actor.id
      )
      RETURNING * INTO v_student;
    ELSE
      UPDATE public.students
      SET admission_status = 'accepted',
          admission_date = COALESCE(admission_date, NOW())
      WHERE id = v_student.id
      RETURNING * INTO v_student;
    END IF;
  ELSIF p_decision = 'declined' THEN
    UPDATE public.students
    SET admission_status = 'declined'
    WHERE application_id = v_app.id;
  END IF;

  INSERT INTO public.activity_logs (
    actor_id, actor_name, actor_role, branch_id, action, entity_type, entity_id, student_name, details
  ) VALUES (
    v_actor.id,
    v_actor.full_name,
    v_actor.role,
    v_app.branch_id,
    CASE p_decision
      WHEN 'accepted' THEN 'Admission Accepted'
      WHEN 'declined' THEN 'Admission Declined'
      ELSE 'Application Reset to Pending'
    END,
    'admission_application',
    v_app.id::TEXT,
    v_app.full_name,
    jsonb_build_object(
      'application_number', v_app.application_number,
      'branch_code', v_branch.code,
      'decision', p_decision,
      'note', p_note
    )
  );

  RETURN jsonb_build_object(
    'application_id', v_app.id,
    'application_number', v_app.application_number,
    'status', p_decision,
    'student_id', v_student.student_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.decide_admission_application(UUID, public.admission_status, TEXT) TO authenticated;

-- ------------------------------------------------------------------------------
-- 15. ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- ------------------------------------------------------------------------------
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screening_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

-- BRANCHES POLICIES
DROP POLICY IF EXISTS "Public can view branches" ON public.branches;
CREATE POLICY "Public can view branches"
  ON public.branches FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Super admin can update branches" ON public.branches;
CREATE POLICY "Super admin can update branches"
  ON public.branches FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ADMIN PROFILES POLICIES
DROP POLICY IF EXISTS "Admins view allowed profiles" ON public.admin_profiles;
CREATE POLICY "Admins view allowed profiles"
  ON public.admin_profiles FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR public.is_super_admin()
    OR (public.is_branch_head_of(branch_id))
  );

DROP POLICY IF EXISTS "Super admin updates profiles" ON public.admin_profiles;
CREATE POLICY "Super admin updates profiles"
  ON public.admin_profiles FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Admins update own safe fields" ON public.admin_profiles;
CREATE POLICY "Admins update own safe fields"
  ON public.admin_profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = public.current_admin_role()
    AND branch_id IS NOT DISTINCT FROM public.current_admin_branch_id()
    AND is_active = public.is_active_admin()
  );

-- ADMISSION APPLICATIONS POLICIES
DROP POLICY IF EXISTS "Admins view own branch applications" ON public.admission_applications;
CREATE POLICY "Admins view own branch applications"
  ON public.admission_applications FOR SELECT
  TO authenticated
  USING (public.can_access_branch(branch_id));

DROP POLICY IF EXISTS "Admins update own branch applications" ON public.admission_applications;
CREATE POLICY "Admins update own branch applications"
  ON public.admission_applications FOR UPDATE
  TO authenticated
  USING (public.can_access_branch(branch_id))
  WITH CHECK (public.can_access_branch(branch_id));

DROP POLICY IF EXISTS "Branch head and super admin delete applications" ON public.admission_applications;
CREATE POLICY "Branch head and super admin delete applications"
  ON public.admission_applications FOR DELETE
  TO authenticated
  USING (public.is_super_admin() OR public.is_branch_head_of(branch_id));

-- STUDENTS POLICIES
DROP POLICY IF EXISTS "Admins view own branch students" ON public.students;
CREATE POLICY "Admins view own branch students"
  ON public.students FOR SELECT
  TO authenticated
  USING (public.can_access_branch(branch_id));

DROP POLICY IF EXISTS "Admins insert own branch students" ON public.students;
CREATE POLICY "Admins insert own branch students"
  ON public.students FOR INSERT
  TO authenticated
  WITH CHECK (public.can_access_branch(branch_id));

DROP POLICY IF EXISTS "Admins update own branch students" ON public.students;
CREATE POLICY "Admins update own branch students"
  ON public.students FOR UPDATE
  TO authenticated
  USING (public.can_access_branch(branch_id))
  WITH CHECK (public.can_access_branch(branch_id));

DROP POLICY IF EXISTS "Branch head and super admin delete students" ON public.students;
CREATE POLICY "Branch head and super admin delete students"
  ON public.students FOR DELETE
  TO authenticated
  USING (public.is_super_admin() OR public.is_branch_head_of(branch_id));

-- ANNOUNCEMENTS POLICIES
DROP POLICY IF EXISTS "Public view active announcements" ON public.announcements;
CREATE POLICY "Public view active announcements"
  ON public.announcements FOR SELECT
  TO anon, authenticated
  USING (
    (is_published = TRUE AND publish_date <= CURRENT_DATE AND (expiry_date IS NULL OR expiry_date >= CURRENT_DATE))
    OR public.is_super_admin()
    OR (public.is_active_admin() AND (branch_id = public.current_admin_branch_id() OR branch_id IS NULL))
  );

DROP POLICY IF EXISTS "Admins insert announcements" ON public.announcements;
CREATE POLICY "Admins insert announcements"
  ON public.announcements FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

DROP POLICY IF EXISTS "Admins update announcements" ON public.announcements;
CREATE POLICY "Admins update announcements"
  ON public.announcements FOR UPDATE
  TO authenticated
  USING (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  )
  WITH CHECK (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

DROP POLICY IF EXISTS "Admins delete announcements" ON public.announcements;
CREATE POLICY "Admins delete announcements"
  ON public.announcements FOR DELETE
  TO authenticated
  USING (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

-- SCREENING DATES POLICIES
DROP POLICY IF EXISTS "Public view published screening dates" ON public.screening_dates;
CREATE POLICY "Public view published screening dates"
  ON public.screening_dates FOR SELECT
  TO anon, authenticated
  USING (
    is_published = TRUE
    OR public.is_super_admin()
    OR (public.is_active_admin() AND (branch_id = public.current_admin_branch_id() OR branch_id IS NULL))
  );

DROP POLICY IF EXISTS "Admins insert screening dates" ON public.screening_dates;
CREATE POLICY "Admins insert screening dates"
  ON public.screening_dates FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

DROP POLICY IF EXISTS "Admins update screening dates" ON public.screening_dates;
CREATE POLICY "Admins update screening dates"
  ON public.screening_dates FOR UPDATE
  TO authenticated
  USING (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  )
  WITH CHECK (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

DROP POLICY IF EXISTS "Admins delete screening dates" ON public.screening_dates;
CREATE POLICY "Admins delete screening dates"
  ON public.screening_dates FOR DELETE
  TO authenticated
  USING (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

-- ACTIVITY LOGS POLICIES (APPEND-ONLY / IMMUTABLE)
DROP POLICY IF EXISTS "Admins view permitted activity logs" ON public.activity_logs;
CREATE POLICY "Admins view permitted activity logs"
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

DROP POLICY IF EXISTS "Admins insert activity logs" ON public.activity_logs;
CREATE POLICY "Admins insert activity logs"
  ON public.activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_admin()
    AND actor_id = auth.uid()
    AND (public.is_super_admin() OR branch_id = public.current_admin_branch_id())
  );
-- Intentionally NO UPDATE and NO DELETE policies on activity_logs!

-- WEBSITE SETTINGS POLICIES
DROP POLICY IF EXISTS "Public view website settings" ON public.website_settings;
CREATE POLICY "Public view website settings"
  ON public.website_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Super admin updates website settings" ON public.website_settings;
CREATE POLICY "Super admin updates website settings"
  ON public.website_settings FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());
