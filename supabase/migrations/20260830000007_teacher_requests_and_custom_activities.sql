-- ============================================================
-- AbleVerse Teacher-Student Request & Custom Individual Activity System
-- Non-destructive & idempotent:
-- 1. Enriches teacher_profiles with specialization & discovery fields
-- 2. Creates teacher_student_requests (pending/accepted/declined/cancelled)
-- 3. Updates is_staff_for() so accepted requests grant authorized access
-- 4. Creates custom_activities for individualized teacher-created tasks
-- ============================================================

-- 1. Enrich teacher_profiles for specializations & student discovery
ALTER TABLE public.teacher_profiles
  ADD COLUMN IF NOT EXISTS display_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS subjects text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS supported_needs text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS age_groups text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS qualifications text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS experience_years int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS availability text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT true;

DROP POLICY IF EXISTS "public teacher profiles read" ON public.teacher_profiles;
CREATE POLICY "public teacher profiles read" ON public.teacher_profiles
  FOR SELECT TO authenticated
  USING (is_public = true OR user_id = auth.uid());

-- 2. Student -> Teacher connection requests
CREATE TABLE IF NOT EXISTS public.teacher_student_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text NOT NULL DEFAULT '',
  support_focus text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz,
  UNIQUE (student_id, teacher_id)
);

CREATE INDEX IF NOT EXISTS tsr_teacher_idx ON public.teacher_student_requests(teacher_id, status);
CREATE INDEX IF NOT EXISTS tsr_student_idx ON public.teacher_student_requests(student_id, status);

GRANT SELECT, INSERT, UPDATE ON public.teacher_student_requests TO authenticated;
GRANT ALL ON public.teacher_student_requests TO service_role;
ALTER TABLE public.teacher_student_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "requests read" ON public.teacher_student_requests;
CREATE POLICY "requests read" ON public.teacher_student_requests
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR teacher_id = auth.uid()
    OR public.is_parent_of(student_id)
  );

DROP POLICY IF EXISTS "student creates request" ON public.teacher_student_requests;
CREATE POLICY "student creates request" ON public.teacher_student_requests
  FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "request participants update" ON public.teacher_student_requests;
CREATE POLICY "request participants update" ON public.teacher_student_requests
  FOR UPDATE TO authenticated
  USING (student_id = auth.uid() OR teacher_id = auth.uid())
  WITH CHECK (student_id = auth.uid() OR teacher_id = auth.uid());

-- 3. Include accepted teacher_student_requests in is_staff_for()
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
  )
  OR EXISTS (
    SELECT 1 FROM public.teacher_student_requests
    WHERE teacher_id = auth.uid() AND student_id = _student_id AND status = 'accepted'
  );
$$;
REVOKE ALL ON FUNCTION public.is_staff_for(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_staff_for(uuid) TO authenticated;

-- 4. Teacher-created individualized activities for connected students
CREATE TABLE IF NOT EXISTS public.custom_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type text NOT NULL DEFAULT 'reading',
  title text NOT NULL,
  instructions text NOT NULL DEFAULT '',
  difficulty int NOT NULL DEFAULT 1,
  due_date date,
  questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  resources jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'assigned',
  student_answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  score int,
  teacher_feedback text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz
);

CREATE INDEX IF NOT EXISTS custom_act_student_idx ON public.custom_activities(student_id, status);
CREATE INDEX IF NOT EXISTS custom_act_teacher_idx ON public.custom_activities(teacher_id, student_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.custom_activities TO authenticated;
GRANT ALL ON public.custom_activities TO service_role;
ALTER TABLE public.custom_activities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "custom activities read" ON public.custom_activities;
CREATE POLICY "custom activities read" ON public.custom_activities
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR teacher_id = auth.uid()
    OR public.is_parent_of(student_id)
  );

DROP POLICY IF EXISTS "teacher creates custom activity" ON public.custom_activities;
CREATE POLICY "teacher creates custom activity" ON public.custom_activities
  FOR INSERT TO authenticated
  WITH CHECK (
    teacher_id = auth.uid()
    AND public.is_staff_for(student_id)
  );

DROP POLICY IF EXISTS "custom activities update" ON public.custom_activities;
CREATE POLICY "custom activities update" ON public.custom_activities
  FOR UPDATE TO authenticated
  USING (teacher_id = auth.uid() OR student_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid() OR student_id = auth.uid());

DROP POLICY IF EXISTS "teacher deletes custom activity" ON public.custom_activities;
CREATE POLICY "teacher deletes custom activity" ON public.custom_activities
  FOR DELETE TO authenticated
  USING (teacher_id = auth.uid());
