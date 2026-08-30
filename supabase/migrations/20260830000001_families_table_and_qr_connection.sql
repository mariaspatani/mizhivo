-- ============================================================
-- AbleVerse Phase 3A: QR Parent–Child Connection
-- families table + family_connections extensions
-- ============================================================

-- 1. FAMILIES TABLE (unique family code per student
CREATE TABLE IF NOT EXISTS public.families (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_code text NOT NULL UNIQUE,
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  qr_value text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.families TO authenticated;
GRANT ALL ON public.families TO service_role;
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;

-- A student can only have ONE family row
CREATE UNIQUE INDEX IF NOT EXISTS families_student_id_idx ON public.families(student_id);

-- RLS policies for families
DROP POLICY IF EXISTS "families read own or parent of" ON public.families;
CREATE POLICY "families read own or parent of" ON public.families FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_parent_of(student_id)
  );

DROP POLICY IF EXISTS "families insert own" ON public.families;
CREATE POLICY "families insert own" ON public.families FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "families update own" ON public.families;
CREATE POLICY "families update own" ON public.families FOR UPDATE TO authenticated
  USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());

-- 2. EXTEND family_connections with family_id + connected_at columns
ALTER TABLE public.family_connections
  ADD COLUMN IF NOT EXISTS family_id uuid REFERENCES public.families(id) ON DELETE SET NULL;

ALTER TABLE public.family_connections
  ADD COLUMN IF NOT EXISTS connected_at timestamptz;

-- 3. RPC: find student + family by family code (ABL-XXXXXX format)
CREATE OR REPLACE FUNCTION public.find_family_by_code(_code text)
RETURNS TABLE (
  family_id uuid,
  student_id uuid,
  full_name text
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT f.id, f.student_id, p.full_name
  FROM public.families f
  JOIN public.profiles p ON p.id = f.student_id
  WHERE upper(replace(f.family_code, '-', '')) = upper(replace(_code, '-', ''))
  LIMIT 1;
$$;
GRANT EXECUTE ON FUNCTION public.find_family_by_code(text) TO authenticated;

-- 4. BACKFILL: for existing students with connection_code, create families row
--    (keeps compatibility with previous 6-char codes)
INSERT INTO public.families (family_code, student_id, qr_value)
SELECT
  'ABL-' || sp.connection_code AS family_code,
  sp.user_id AS student_id,
  '{"familyCode":"ABL-' || sp.connection_code || '"}' AS qr_value
FROM public.student_profiles sp
WHERE NOT EXISTS (
  SELECT 1 FROM public.families f WHERE f.student_id = sp.user_id
)
ON CONFLICT (family_code) DO NOTHING;
