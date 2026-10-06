-- Session 33: Cost Override RAP
ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS rap_override NUMERIC NULL,
  ADD COLUMN IF NOT EXISTS manual_rap BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_tasks_rap_override
  ON public.tasks (project_id)
  WHERE rap_override IS NOT NULL;