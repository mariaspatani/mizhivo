-- ============================================================
-- AbleVerse Automatic Profile Initialization Trigger & Backfill
-- Non-destructive & idempotent:
-- 1. Automatically initializes profiles, user_roles, and role-specific
--    profile rows whenever a new user signs up in auth.users (even
--    before email confirmation when no client session exists yet).
-- 2. Safely backfills any existing auth.users accounts that are
--    missing profiles / role rows, without overwriting existing data.
-- ============================================================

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
  IF v_role NOT IN ('student', 'parent', 'teacher') THEN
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

  -- 1. profiles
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

  -- 2. user_roles
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, v_app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  -- 3. Role-specific profile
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

  ELSIF v_role = 'teacher' THEN
    v_institution := coalesce(NEW.raw_user_meta_data->>'institution', '');
    INSERT INTO public.teacher_profiles (user_id, institution, teacher_code)
    VALUES (NEW.id, v_institution, v_conn_code)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill existing auth.users accounts that are missing profiles (safe & non-destructive)
INSERT INTO public.profiles (id, email, full_name, role, child_name, family_code)
SELECT
  u.id,
  coalesce(u.email, ''),
  coalesce(
    nullif(trim(u.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(u.raw_user_meta_data->>'fullName'), ''),
    split_part(coalesce(u.email, ''), '@', 1),
    'AbleVerse User'
  ),
  CASE
    WHEN lower(coalesce(u.raw_user_meta_data->>'role', '')) IN ('student', 'parent', 'teacher')
      THEN lower(u.raw_user_meta_data->>'role')
    ELSE 'student'
  END,
  CASE
    WHEN coalesce(lower(u.raw_user_meta_data->>'role'), 'student') = 'student'
      THEN coalesce(
        nullif(trim(u.raw_user_meta_data->>'child_name'), ''),
        nullif(trim(u.raw_user_meta_data->>'full_name'), ''),
        split_part(coalesce(u.email, ''), '@', 1),
        'AbleVerse User'
      )
    ELSE NULL
  END,
  coalesce(
    nullif(trim(u.raw_user_meta_data->>'family_code'), ''),
    'ABL-' || upper(substr(replace(u.id::text, '-', ''), 1, 6))
  )
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id)
ON CONFLICT (id) DO NOTHING;

