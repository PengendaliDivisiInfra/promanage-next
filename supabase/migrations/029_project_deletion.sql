-- 029: pastikan kolom deleted_at + archived_at + audit log siap
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_projects_not_deleted
  ON public.projects(org_id)
  WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS public.project_deletion_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL,
  project_name TEXT NOT NULL,
  deleted_by UUID REFERENCES auth.users(id),
  deleted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  mode TEXT NOT NULL DEFAULT 'soft',
  task_count INT NOT NULL DEFAULT 0,
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_project_deletion_log_proj
  ON public.project_deletion_log(project_id);

ALTER TABLE public.project_deletion_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pdl_select ON public.project_deletion_log;
CREATE POLICY pdl_select ON public.project_deletion_log
  FOR SELECT USING (
    project_id IN (
      SELECT project_id FROM public.project_members WHERE user_id = auth.uid()
    )
  );