-- 022_progress_history.sql
-- Layer 6 Tracking: historical progress snapshot
-- Bagian A: table + indexes + RLS

CREATE TABLE IF NOT EXISTS public.progress_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  progress_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  recorded_by UUID REFERENCES auth.users(id),
  notes TEXT,
  source TEXT NOT NULL DEFAULT 'manual'
);

CREATE INDEX IF NOT EXISTS idx_progress_history_task
  ON public.progress_history(task_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_progress_history_project
  ON public.progress_history(project_id, recorded_at DESC);

ALTER TABLE public.progress_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ph_select ON public.progress_history;
CREATE POLICY ph_select ON public.progress_history
  FOR SELECT USING (
    project_id IN (
      SELECT project_id FROM public.project_members WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS ph_insert ON public.progress_history;
CREATE POLICY ph_insert ON public.progress_history
  FOR INSERT WITH CHECK (
    project_id IN (
      SELECT project_id FROM public.project_members WHERE user_id = auth.uid()
    )
  );