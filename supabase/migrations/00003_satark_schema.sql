-- =============================================================
-- Satark — AI Scam Shield Schema Migration
-- Adds ss_checks table without modifying or dropping existing tables.
-- =============================================================

-- -------------------------------------------------------
-- 1. SS CHECKS
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ss_checks (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  input_kind     text NOT NULL
    CHECK (input_kind IN ('text', 'url', 'email', 'mixed')),
  input_excerpt  text NOT NULL
    CHECK (char_length(input_excerpt) <= 500),
  risk_level     text NOT NULL
    CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  risk_score     integer NOT NULL
    CHECK (risk_score BETWEEN 0 AND 100),
  scam_type      text NOT NULL
    CHECK (char_length(scam_type) BETWEEN 1 AND 120),
  signals        jsonb NOT NULL,
  result         jsonb NOT NULL,
  source         text NOT NULL
    CHECK (source IN ('gemini', 'fallback')),
  language       text NOT NULL DEFAULT 'en'
    CHECK (language IN ('en', 'hi', 'kn')),
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ss_checks_owner_id ON public.ss_checks(owner_id);
CREATE INDEX IF NOT EXISTS idx_ss_checks_created_at ON public.ss_checks(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ss_checks_owner_created ON public.ss_checks(owner_id, created_at DESC);

-- -------------------------------------------------------
-- 2. ROW LEVEL SECURITY
-- -------------------------------------------------------

-- Helper: check if the current user owns the check record
CREATE OR REPLACE FUNCTION public.owns_ss_check(check_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.ss_checks
    WHERE id = check_id AND owner_id = auth.uid()
  );
$$;

ALTER TABLE public.ss_checks ENABLE ROW LEVEL SECURITY;

CREATE POLICY ss_checks_select ON public.ss_checks
  FOR SELECT USING (public.owns_ss_check(id));

CREATE POLICY ss_checks_insert ON public.ss_checks
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY ss_checks_update ON public.ss_checks
  FOR UPDATE USING (public.owns_ss_check(id))
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY ss_checks_delete ON public.ss_checks
  FOR DELETE USING (public.owns_ss_check(id));

