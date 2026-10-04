-- ============================================================
-- 007d_project_hsd_overrides.sql
-- Override harga HSD per project (Fase 7.a)
-- Reconstructed from production 2026-10-05 (Session 14)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.project_hsd_overrides (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id            UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  hsd_id                UUID NOT NULL REFERENCES public.master_hsd(id) ON DELETE CASCADE,
  override_base_price   NUMERIC NOT NULL DEFAULT 0,
  override_actual_price NUMERIC NOT NULL DEFAULT 0,
  notes                 TEXT,
  created_at            TIMESTAMPTZ DEFAULT now(),
  updated_at            TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS project_hsd_overrides_project_id_hsd_id_key
  ON public.project_hsd_overrides(project_id, hsd_id);
CREATE INDEX IF NOT EXISTS idx_proj_hsd_ovr_project
  ON public.project_hsd_overrides(project_id);

ALTER TABLE public.project_hsd_overrides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users access project hsd overrides" ON public.project_hsd_overrides;
CREATE POLICY "Users access project hsd overrides" ON public.project_hsd_overrides
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = project_hsd_overrides.project_id
      AND pm.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = project_hsd_overrides.project_id
      AND pm.user_id = auth.uid()
  ));

DROP TRIGGER IF EXISTS trg_proj_hsd_ovr_updated ON public.project_hsd_overrides;
CREATE TRIGGER trg_proj_hsd_ovr_updated
  BEFORE UPDATE ON public.project_hsd_overrides
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();