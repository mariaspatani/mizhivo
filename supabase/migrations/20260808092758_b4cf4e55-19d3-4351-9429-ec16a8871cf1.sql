REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_parent_of(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.find_student_by_code(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.find_student_by_code(text) TO authenticated;