-- ============================================================
-- Migration: 033 -- OBS code di tasks
-- Purpose: IPMR Format 2 -- OBS / Functional Report rollup
-- Run in Supabase Studio > SQL Editor
-- ============================================================

ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS obs_code TEXT,
  ADD COLUMN IF NOT EXISTS obs_name TEXT;

CREATE INDEX IF NOT EXISTS idx_tasks_obs_code
  ON public.tasks (project_id, obs_code);

COMMENT ON COLUMN public.tasks.obs_code IS
  'OBS code -- divisi/fungsi/subkontraktor. IPMR Format 2.';
COMMENT ON COLUMN public.tasks.obs_name IS
  'Display name OBS. Fallback ke obs_code kalau kosong.';