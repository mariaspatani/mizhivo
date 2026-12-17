-- ============================================================
-- AbleVerse Fix: Restore EXECUTE permissions on RLS helper functions
-- Root cause: migration 20260808092758 revoked EXECUTE on
-- public.is_parent_of(uuid) and public.has_role(uuid, public.app_role)
-- from authenticated, causing 42501 "permission denied for function is_parent_of"
-- on SELECT/INSERT/UPDATE across profiles, student_profiles, practice_results,
-- assessment_results, achievements, learning_goals, assignments, and families.
-- ============================================================

GRANT EXECUTE ON FUNCTION public.is_parent_of(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.find_student_by_code(text) TO authenticated;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'is_teacher_of'
  ) THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.is_teacher_of(uuid) TO authenticated';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'find_family_by_code'
  ) THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.find_family_by_code(text) TO authenticated';
  END IF;
END $$;

