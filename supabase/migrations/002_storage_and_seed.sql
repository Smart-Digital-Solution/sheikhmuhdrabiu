-- ==============================================================================
-- MUASSASATU SHEIKH MUHAMMAD RABIU LITTAHFIZUL QURAN
-- Migration 002: Storage Buckets, Storage RLS Policies & Initial School Seed
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SEED EXACTLY TWO OFFICIAL BRANCHES
-- ------------------------------------------------------------------------------
INSERT INTO public.branches (code, slug, name, short_name, is_main, address, phone, email, description, admissions_open)
VALUES
  (
    'SMN',
    'sani-mai-nagge',
    'Sani Mai Nagge – Main Branch',
    'Sani Mai Nagge',
    TRUE,
    'Sani Mai Nagge, Gwale Local Government Area, Kano State, Nigeria',
    '+234 800 000 0001',
    'sanimainagge@msmr-quran.edu.ng',
    'Our founding flagship campus offering intensive one-year Qur''an memorization (Tahfiz), Tajweed mastery, Islamic character tarbiyah, and structured supervision under experienced Huffaz.',
    TRUE
  ),
  (
    'GD',
    'goran-dutse',
    'Goran Dutse – Second Branch',
    'Goran Dutse',
    FALSE,
    'Goran Dutse, Gwale Local Government Area, Kano State, Nigeria',
    '+234 800 000 0002',
    'gorandutse@msmr-quran.edu.ng',
    'Our dedicated second campus upholding the same distinguished curriculum, one-year memorization discipline, spiritual nurturing, and unified academic standards of the Main Branch.',
    TRUE
  )
ON CONFLICT (code) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 2. SEED DEFAULT WEBSITE SETTINGS SINGLETON
-- ------------------------------------------------------------------------------
INSERT INTO public.website_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 3. CREATE STORAGE BUCKETS
-- ------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'student-passports',
    'student-passports',
    FALSE,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/jpg', 'image/png']
  ),
  (
    'student-certificates',
    'student-certificates',
    FALSE,
    10485760, -- 10 MB
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
  ),
  (
    'public-announcements',
    'public-announcements',
    TRUE,
    10485760, -- 10 MB
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ------------------------------------------------------------------------------
-- 4. STORAGE ROW LEVEL SECURITY POLICIES
-- Folder convention: <branch_slug>/<filename> (e.g., sani-mai-nagge/abc.jpg)
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins read branch passports" ON storage.objects;
CREATE POLICY "Admins read branch passports"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'student-passports' AND (
      public.is_super_admin() OR (
        public.is_active_admin() AND
        (storage.foldername(name))[1] = (
          SELECT slug FROM public.branches WHERE id = public.current_admin_branch_id()
        )
      )
    )
  );

DROP POLICY IF EXISTS "Admins write branch passports" ON storage.objects;
CREATE POLICY "Admins write branch passports"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'student-passports' AND (
      public.is_super_admin() OR (
        public.is_active_admin() AND
        (storage.foldername(name))[1] = (
          SELECT slug FROM public.branches WHERE id = public.current_admin_branch_id()
        )
      )
    )
  );

DROP POLICY IF EXISTS "Admins read branch certificates" ON storage.objects;
CREATE POLICY "Admins read branch certificates"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'student-certificates' AND (
      public.is_super_admin() OR (
        public.is_active_admin() AND
        (storage.foldername(name))[1] = (
          SELECT slug FROM public.branches WHERE id = public.current_admin_branch_id()
        )
      )
    )
  );

DROP POLICY IF EXISTS "Admins write branch certificates" ON storage.objects;
CREATE POLICY "Admins write branch certificates"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'student-certificates' AND (
      public.is_super_admin() OR (
        public.is_active_admin() AND
        (storage.foldername(name))[1] = (
          SELECT slug FROM public.branches WHERE id = public.current_admin_branch_id()
        )
      )
    )
  );

DROP POLICY IF EXISTS "Public read announcement media" ON storage.objects;
CREATE POLICY "Public read announcement media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'public-announcements');

DROP POLICY IF EXISTS "Admins manage announcement media" ON storage.objects;
CREATE POLICY "Admins manage announcement media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'public-announcements' AND public.is_active_admin()
  );

DROP POLICY IF EXISTS "Admins delete announcement media" ON storage.objects;
CREATE POLICY "Admins delete announcement media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'public-announcements' AND (
      public.is_super_admin() OR (
        public.is_active_admin() AND
        (storage.foldername(name))[1] = (
          SELECT slug FROM public.branches WHERE id = public.current_admin_branch_id()
        )
      )
    )
  );
