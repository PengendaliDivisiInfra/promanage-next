-- ============================================================
-- 013b_project_hsd_alat_overrides.sql
-- Override HSD alat per project (Fase 8.m)
-- Applied to production: 2026-10-05
-- ============================================================

CREATE TABLE IF NOT EXISTS public.project_hsd_alat_overrides (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id              UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  hsd_id                  UUID NOT NULL REFERENCES public.master_hsd(id) ON DELETE CASCADE,
  override_params         JSONB NOT NULL DEFAULT '{}'::jsonb,
  override_calculated_hsd NUMERIC,
  notes                   TEXT,
  created_by              UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS project_hsd_alat_overrides_project_id_hsd_id_key
  ON public.project_hsd_alat_overrides (project_id, hsd_id);
CREATE INDEX IF NOT EXISTS idx_proj_hsd_alat_ovr_project
  ON public.project_hsd_alat_overrides (project_id);
CREATE INDEX IF NOT EXISTS idx_proj_hsd_alat_ovr_hsd
  ON public.project_hsd_alat_overrides (hsd_id);

ALTER TABLE public.project_hsd_alat_overrides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "proj_hsd_alat_ovr_select" ON public.project_hsd_alat_overrides;
CREATE POLICY "proj_hsd_alat_ovr_select" ON public.project_hsd_alat_overrides
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = project_hsd_alat_overrides.project_id
      AND pm.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "proj_hsd_alat_ovr_insert" ON public.project_hsd_alat_overrides;
CREATE POLICY "proj_hsd_alat_ovr_insert" ON public.project_hsd_alat_overrides
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = project_hsd_alat_overrides.project_id
      AND pm.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "proj_hsd_alat_ovr_update" ON public.project_hsd_alat_overrides;
CREATE POLICY "proj_hsd_alat_ovr_update" ON public.project_hsd_alat_overrides
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = project_hsd_alat_overrides.project_id
      AND pm.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "proj_hsd_alat_ovr_delete" ON public.project_hsd_alat_overrides;
CREATE POLICY "proj_hsd_alat_ovr_delete" ON public.project_hsd_alat_overrides
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = project_hsd_alat_overrides.project_id
      AND pm.user_id = auth.uid()
  ));

DROP TRIGGER IF EXISTS trg_proj_hsd_alat_ovr_updated ON public.project_hsd_alat_overrides;
CREATE TRIGGER trg_proj_hsd_alat_ovr_updated
  BEFORE UPDATE ON public.project_hsd_alat_overrides
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();