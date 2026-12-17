-- ============================================================
-- AbleVerse Auth, Profile Initialization & Onboarding RLS Migration
-- Non-destructive & idempotent: ensures authenticated users can
-- reliably read, insert, and update their own profile & role rows.
-- ============================================================

-- 1. Ensure authenticated role has required table privileges
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.student_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.parent_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.teacher_profiles TO authenticated;
GRANT SELECT, INSERT ON public.user_roles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.families TO authenticated;

-- 2. Ensure profiles RLS policies allow users to read, insert, and update their own row
DROP POLICY IF EXISTS "profiles select own" ON public.profiles;
CREATE POLICY "profiles select own" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "profiles insert own" ON public.profiles;
CREATE POLICY "profiles insert own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "profiles update own" ON public.profiles;
CREATE POLICY "profiles update own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- 3. Ensure user_roles RLS policies allow users to read and insert their own role
DROP POLICY IF EXISTS "own roles read" ON public.user_roles;
CREATE POLICY "own roles read" ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "own roles insert" ON public.user_roles;
CREATE POLICY "own roles insert" ON public.user_roles
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- 4. Ensure student_profiles RLS policies allow students to insert and update their own row
DROP POLICY IF EXISTS "student profile insert" ON public.student_profiles;
CREATE POLICY "student profile insert" ON public.student_profiles
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "student profile update" ON public.student_profiles;
CREATE POLICY "student profile update" ON public.student_profiles
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 5. Ensure parent_profiles and teacher_profiles RLS policies allow own-row management
DROP POLICY IF EXISTS "own parent profile" ON public.parent_profiles;
CREATE POLICY "own parent profile" ON public.parent_profiles
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "own teacher profile" ON public.teacher_profiles;
CREATE POLICY "own teacher profile" ON public.teacher_profiles
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 6. Ensure safe column defaults on student_profiles
ALTER TABLE public.student_profiles
  ALTER COLUMN preferred_language SET DEFAULT 'en',
  ALTER COLUMN support_needs SET DEFAULT '{}',
  ALTER COLUMN learning_preferences SET DEFAULT '{}',
  ALTER COLUMN interests SET DEFAULT '{}',
  ALTER COLUMN accessibility SET DEFAULT '{}'::jsonb,
  ALTER COLUMN onboarded SET DEFAULT false;
