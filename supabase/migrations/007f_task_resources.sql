-- ============================================================
-- 007f_task_resources.sql
-- Hasil resource explosion per task (Fase 7.b)
-- Reconstructed from production 2026-10-05 (Session 14)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.task_resources (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id           UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  project_id        UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  hsd_id            UUID NOT NULL REFERENCES public.master_hsd(id) ON DELETE RESTRICT,
  component_type    TEXT NOT NULL,
  coefficient       NUMERIC NOT NULL,
  volume            NUMERIC NOT NULL,
  total_native      NUMERIC NOT NULL,
  native_unit       TEXT NOT NULL,
  total_normalized  NUMERIC,
  normalized_unit   TEXT,
  conversion_factor NUMERIC,
  notes             TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_task_resources_task
  ON public.task_resources(task_id);
CREATE INDEX IF NOT EXISTS idx_task_resources_project
  ON public.task_resources(project_id);
CREATE INDEX IF NOT EXISTS idx_task_resources_hsd
  ON public.task_resources(hsd_id);

ALTER TABLE public.task_resources ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users access task resources" ON public.task_resources;
CREATE POLICY "Users access task resources" ON public.task_resources
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = task_resources.project_id
      AND pm.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = task_resources.project_id
      AND pm.user_id = auth.uid()
  ));