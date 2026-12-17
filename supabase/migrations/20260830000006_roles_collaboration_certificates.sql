-- ============================================================
-- AbleVerse Ecosystem Upgrade:
-- 1. Extend app_role enum for Special Educator & Specialist roles
-- 2. Extend teacher_profiles with specialization
-- 3. Extend student_profiles with XP, level & completed_modules
-- 4. Extend study_materials for educator authoring & learning modes
-- 5. Add educator_student_links, collaboration_notes & certificates
-- 6. Secure RLS policies & helper functions (preserving existing data)
-- ============================================================

-- 1. Extend app_role enum idempotently
DO $$
BEGIN
  ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'special_educator';
  ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'speech_specialist';
  ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'sign_instructor';
  ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'occupational_therapist';
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;

-- 2. Extend teacher_profiles for educator specializations
ALTER TABLE public.teacher_profiles
  ADD COLUMN IF NOT EXISTS specialization text NOT NULL DEFAULT '';

-- 3. Extend student_profiles for gamified level progression
ALTER TABLE public.student_profiles
  ADD COLUMN IF NOT EXISTS xp int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS current_level int NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS completed_modules text[] NOT NULL DEFAULT '{}';

-- 4. Extend study_materials for centralized educator/specialist authoring
ALTER TABLE public.study_materials
  ADD COLUMN IF NOT EXISTS learning_mode text NOT NULL DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS age_group text NOT NULL DEFAULT 'all',
  ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS illustration text NOT NULL DEFAULT '📖',
  ADD COLUMN IF NOT EXISTS completion_criteria text NOT NULL DEFAULT 'Read lesson & complete activity',
  ADD COLUMN IF NOT EXISTS created_by uuid;

GRANT SELECT, INSERT, UPDATE ON public.study_materials TO authenticated;

DROP POLICY IF EXISTS "educators manage study materials" ON public.study_materials;
CREATE POLICY "educators manage study materials" ON public.study_materials
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role::text IN (
          'teacher',
          'special_educator',
          'speech_specialist',
          'sign_instructor',
          'occupational_therapist'
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role::text IN (
          'teacher',
          'special_educator',
          'speech_specialist',
          'sign_instructor',
          'occupational_therapist'
        )
    )
  );

-- 5. Educator / Specialist <-> Student authorization links
CREATE TABLE IF NOT EXISTS public.educator_student_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  educator_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  staff_role text NOT NULL DEFAULT 'teacher',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (educator_id, student_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.educator_student_links TO authenticated;
GRANT ALL ON public.educator_student_links TO service_role;
ALTER TABLE public.educator_student_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "staff links read" ON public.educator_student_links;
CREATE POLICY "staff links read" ON public.educator_student_links
  FOR SELECT TO authenticated
  USING (
    educator_id = auth.uid()
    OR student_id = auth.uid()
    OR public.is_parent_of(student_id)
  );

DROP POLICY IF EXISTS "staff links insert" ON public.educator_student_links;
CREATE POLICY "staff links insert" ON public.educator_student_links
  FOR INSERT TO authenticated
  WITH CHECK (educator_id = auth.uid());

DROP POLICY IF EXISTS "staff links delete" ON public.educator_student_links;
CREATE POLICY "staff links delete" ON public.educator_student_links
  FOR DELETE TO authenticated
  USING (educator_id = auth.uid());

-- Helper: true when current user is an authorized teacher/educator/specialist for _student_id
CREATE OR REPLACE FUNCTION public.is_staff_for(_student_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.assignments
    WHERE assigned_by = auth.uid() AND student_id = _student_id
  )
  OR EXISTS (
    SELECT 1 FROM public.educator_student_links
    WHERE educator_id = auth.uid() AND student_id = _student_id
  );
$$;
REVOKE ALL ON FUNCTION public.is_staff_for(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_staff_for(uuid) TO authenticated;

-- Update teacher/staff visibility policies to include educator_student_links
DROP POLICY IF EXISTS "profiles select own or linked" ON public.profiles;
CREATE POLICY "profiles select own or linked" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR public.is_parent_of(id)
    OR public.is_staff_for(id)
  );

DROP POLICY IF EXISTS "student profile read" ON public.student_profiles;
CREATE POLICY "student profile read" ON public.student_profiles
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_parent_of(user_id)
    OR public.is_staff_for(user_id)
  );

DROP POLICY IF EXISTS "practice read" ON public.practice_results;
CREATE POLICY "practice read" ON public.practice_results
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_parent_of(student_id)
    OR public.is_staff_for(student_id)
  );

DROP POLICY IF EXISTS "assessment result read" ON public.assessment_results;
CREATE POLICY "assessment result read" ON public.assessment_results
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_parent_of(student_id)
    OR public.is_staff_for(student_id)
  );

DROP POLICY IF EXISTS "achievement read" ON public.achievements;
CREATE POLICY "achievement read" ON public.achievements
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_parent_of(student_id)
    OR public.is_staff_for(student_id)
  );

DROP POLICY IF EXISTS "goal read" ON public.learning_goals;
CREATE POLICY "goal read" ON public.learning_goals
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_parent_of(student_id)
    OR public.is_staff_for(student_id)
  );

DROP POLICY IF EXISTS "goal insert" ON public.learning_goals;
CREATE POLICY "goal insert" ON public.learning_goals
  FOR INSERT TO authenticated
  WITH CHECK (
    created_by = auth.uid()
    AND (
      student_id = auth.uid()
      OR public.is_parent_of(student_id)
      OR public.is_staff_for(student_id)
    )
  );

DROP POLICY IF EXISTS "assignment insert" ON public.assignments;
CREATE POLICY "assignment insert" ON public.assignments
  FOR INSERT TO authenticated
  WITH CHECK (
    assigned_by = auth.uid()
    AND (
      public.is_parent_of(student_id)
      OR public.is_staff_for(student_id)
      OR EXISTS (
        SELECT 1 FROM public.user_roles ur
        WHERE ur.user_id = auth.uid()
          AND ur.role::text IN (
            'teacher',
            'special_educator',
            'speech_specialist',
            'sign_instructor',
            'occupational_therapist'
          )
      )
    )
  );

-- 6. Collaboration notes (non-diagnostic observations & accommodations)
CREATE TABLE IF NOT EXISTS public.collaboration_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_role text NOT NULL DEFAULT 'teacher',
  author_name text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'adaptation',
  note text NOT NULL,
  visible_to_parent boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.collaboration_notes TO authenticated;
GRANT ALL ON public.collaboration_notes TO service_role;
ALTER TABLE public.collaboration_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "collab notes read" ON public.collaboration_notes;
CREATE POLICY "collab notes read" ON public.collaboration_notes
  FOR SELECT TO authenticated
  USING (
    author_id = auth.uid()
    OR public.is_staff_for(student_id)
    OR (visible_to_parent AND public.is_parent_of(student_id))
    OR (visible_to_parent AND student_id = auth.uid())
  );

DROP POLICY IF EXISTS "collab notes insert" ON public.collaboration_notes;
CREATE POLICY "collab notes insert" ON public.collaboration_notes
  FOR INSERT TO authenticated
  WITH CHECK (
    author_id = auth.uid()
    AND (public.is_staff_for(student_id) OR public.is_parent_of(student_id))
  );

-- 7. Verified Certificates table
CREATE TABLE IF NOT EXISTS public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  certificate_code text NOT NULL UNIQUE,
  kind text NOT NULL DEFAULT 'zone_completion',
  title text NOT NULL,
  learning_path text NOT NULL DEFAULT 'Inclusive Learning',
  description text NOT NULL DEFAULT '',
  issuer_name text NOT NULL DEFAULT 'AbleVerse Inclusive Learning Academy',
  issued_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.certificates TO authenticated;
GRANT ALL ON public.certificates TO service_role;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "certificates read" ON public.certificates;
CREATE POLICY "certificates read" ON public.certificates
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_parent_of(student_id)
    OR public.is_staff_for(student_id)
  );

DROP POLICY IF EXISTS "certificates insert own" ON public.certificates;
CREATE POLICY "certificates insert own" ON public.certificates
  FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

-- 8. Update handle_new_user() trigger to support all 7 roles safely
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text;
  v_app_role public.app_role;
  v_full_name text;
  v_family_code text;
  v_conn_code text;
  v_age int;
  v_lang text;
  v_institution text;
BEGIN
  v_role := lower(coalesce(NEW.raw_user_meta_data->>'role', 'student'));
  IF v_role NOT IN (
    'student',
    'parent',
    'teacher',
    'special_educator',
    'speech_specialist',
    'sign_instructor',
    'occupational_therapist'
  ) THEN
    v_role := 'student';
  END IF;
  v_app_role := v_role::public.app_role;

  v_full_name := coalesce(
    nullif(trim(NEW.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(NEW.raw_user_meta_data->>'fullName'), ''),
    split_part(coalesce(NEW.email, ''), '@', 1),
    'AbleVerse User'
  );

  v_conn_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  v_family_code := coalesce(
    nullif(trim(NEW.raw_user_meta_data->>'family_code'), ''),
    'ABL-' || v_conn_code
  );

  INSERT INTO public.profiles (id, email, full_name, role, child_name, family_code)
  VALUES (
    NEW.id,
    coalesce(NEW.email, ''),
    v_full_name,
    v_role,
    CASE WHEN v_role = 'student'
      THEN coalesce(nullif(trim(NEW.raw_user_meta_data->>'child_name'), ''), v_full_name)
      ELSE NULL
    END,
    v_family_code
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, v_app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  IF v_role = 'student' THEN
    BEGIN
      v_age := NULLIF(NEW.raw_user_meta_data->>'age', '')::int;
    EXCEPTION WHEN OTHERS THEN
      v_age := NULL;
    END;
    v_lang := coalesce(nullif(trim(NEW.raw_user_meta_data->>'language'), ''), 'en');

    INSERT INTO public.student_profiles (user_id, age, preferred_language, connection_code)
    VALUES (NEW.id, v_age, v_lang, v_conn_code)
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.families (family_code, student_id, qr_value)
    VALUES (v_family_code, NEW.id, json_build_object('familyCode', v_family_code)::text)
    ON CONFLICT (student_id) DO NOTHING;

  ELSIF v_role = 'parent' THEN
    INSERT INTO public.parent_profiles (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

  ELSE
    v_institution := coalesce(NEW.raw_user_meta_data->>'institution', '');
    INSERT INTO public.teacher_profiles (user_id, institution, teacher_code, specialization)
    VALUES (NEW.id, v_institution, v_conn_code, v_role)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;
