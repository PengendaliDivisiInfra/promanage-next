-- 027: daily targets
CREATE TABLE IF NOT EXISTS public.daily_targets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  target_date DATE NOT NULL,
  baseline_volume NUMERIC(15,4) NOT NULL DEFAULT 0,
  capacity_volume NUMERIC(15,4) NOT NULL DEFAULT 0,
  recovery_volume NUMERIC(15,4) NOT NULL DEFAULT 0,
  target_volume NUMERIC(15,4) NOT NULL DEFAULT 0,
  actual_volume NUMERIC(15,4),
  volume_unit TEXT,
  source TEXT NOT NULL DEFAULT 'baseline',
  computed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (task_id, target_date)
);

CREATE INDEX IF NOT EXISTS idx_daily_targets_project_date
  ON public.daily_targets(project_id, target_date);

CREATE INDEX IF NOT EXISTS idx_daily_targets_task
  ON public.daily_targets(task_id, target_date);

ALTER TABLE public.daily_targets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS dt_select ON public.daily_targets;
CREATE POLICY dt_select ON public.daily_targets
  FOR SELECT USING (
    project_id IN (
      SELECT project_id FROM public.project_members WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS dt_write ON public.daily_targets;
CREATE POLICY dt_write ON public.daily_targets
  FOR ALL USING (
    project_id IN (
      SELECT pm.project_id FROM public.project_members pm
      WHERE pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin', 'member')
    )
  );