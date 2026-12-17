-- ============================================================
-- AbleVerse Phase 4: Teacher/Parent RLS visibility, goal delete policy,
-- and unified student lookup by connection_code OR ABL-XXXXXX family_code.
-- Non-destructive & idempotent: preserves all existing tables and data.
-- ============================================================

-- 1. Helper: check whether a teacher has assigned work to a student
CREATE OR REPLACE FUNCTION public.is_teacher_of(_student_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.assignments
    WHERE assigned_by = auth.uid() AND student_id = _student_id
  );
$$;
REVOKE ALL ON FUNCTION public.is_teacher_of(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_teacher_of(uuid) TO authenticated;

-- 2. Allow parents and teachers to read linked/assigned students' basic profiles
DROP POLICY IF EXISTS "profiles select own" ON public.profiles;
DROP POLICY IF EXISTS "profiles select own or linked" ON public.profiles;
CREATE POLICY "profiles select own or linked" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR public.is_parent_of(id)
    OR public.is_teacher_of(id)
  );

-- 3. Allow teachers to read assigned students' student_profiles, practice_results,
--    assessment_results, and achievements (parents already have access via is_parent_of)
DROP POLICY IF EXISTS "student profile read" ON public.student_profiles;
CREATE POLICY "student profile read" ON public.student_profiles
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_parent_of(user_id)
    OR public.is_teacher_of(user_id)
  );

DROP POLICY IF EXISTS "practice read" ON public.practice_results;
CREATE POLICY "practice read" ON public.practice_results
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_parent_of(student_id)
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "assessment result read" ON public.assessment_results;
CREATE POLICY "assessment result read" ON public.assessment_results
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_parent_of(student_id)
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "achievement read" ON public.achievements;
CREATE POLICY "achievement read" ON public.achievements
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_parent_of(student_id)
    OR public.is_teacher_of(student_id)
  );

-- 4. Allow parents/students to delete their own learning goals / daily routine items
DROP POLICY IF EXISTS "goal delete" ON public.learning_goals;
CREATE POLICY "goal delete" ON public.learning_goals
  FOR DELETE TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id));

-- 5. Allow teachers to look up students by either 6-char connection_code or ABL-XXXXXX family_code
CREATE OR REPLACE FUNCTION public.find_student_by_code(_code text)
RETURNS TABLE (student_id uuid, full_name text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT sp.user_id, p.full_name
  FROM public.student_profiles sp
  JOIN public.profiles p ON p.id = sp.user_id
  LEFT JOIN public.families f ON f.student_id = sp.user_id
  WHERE upper(replace(sp.connection_code, '-', '')) = upper(replace(_code, '-', ''))
     OR upper(replace(coalesce(f.family_code, ''), '-', '')) = upper(replace(_code, '-', ''))
  LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.find_student_by_code(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.find_student_by_code(text) TO authenticated;

