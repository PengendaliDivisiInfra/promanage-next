-- 025: project params untuk daily target
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS work_hours_per_day NUMERIC(3,1) DEFAULT 8.0,
  ADD COLUMN IF NOT EXISTS efficiency_factor NUMERIC(3,2) DEFAULT 0.85,
  ADD COLUMN IF NOT EXISTS work_days_pattern TEXT DEFAULT 'mon-sat';

-- Constraint pattern values
ALTER TABLE public.projects
  DROP CONSTRAINT IF EXISTS projects_work_days_pattern_chk;
ALTER TABLE public.projects
  ADD CONSTRAINT projects_work_days_pattern_chk
  CHECK (work_days_pattern IN ('mon-fri', 'mon-sat', 'mon-sun', 'custom'));

-- Efficiency bounds
ALTER TABLE public.projects
  DROP CONSTRAINT IF EXISTS projects_efficiency_chk;
ALTER TABLE public.projects
  ADD CONSTRAINT projects_efficiency_chk
  CHECK (efficiency_factor > 0 AND efficiency_factor <= 1);