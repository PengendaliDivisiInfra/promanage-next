-- Session 23: readiness JSONB (label di baseline_slots sudah ada sebagai `name`)

ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS readiness JSONB
  DEFAULT '{"material":false,"alat":false,"tenaga":false}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_tasks_project_start_date
  ON public.tasks (project_id, start_date);