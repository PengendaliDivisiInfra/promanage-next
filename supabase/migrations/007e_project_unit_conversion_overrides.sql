-- ============================================================
-- 007e_project_unit_conversion_overrides.sql
-- Override konversi satuan per project (Fase 7.a)
-- Reconstructed from production 2026-10-05 (Session 14)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.project_unit_conversion_overrides (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id    UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  from_unit     TEXT NOT NULL,
  to_unit       TEXT NOT NULL,
  factor        NUMERIC NOT NULL,
  material_type TEXT,
  notes         TEXT,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_proj_unit_conv_ovr_project
  ON public.project_unit_conversion_overrides(project_id);
CREATE INDEX IF NOT EXISTS idx_proj_unit_conv_ovr_units
  ON public.project_unit_conversion_overrides(project_id, from_unit, to_unit);

ALTER TABLE public.project_unit_conversion_overrides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users access project unit conv overrides" ON public.project_unit_conversion_overrides;
CREATE POLICY "Users access project unit conv overrides" ON public.project_unit_conversion_overrides
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = project_unit_conversion_overrides.project_id
      AND pm.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = project_unit_conversion_overrides.project_id
      AND pm.user_id = auth.uid()
  ));

DROP TRIGGER IF EXISTS trg_proj_unit_conv_ovr_updated ON public.project_unit_conversion_overrides;
CREATE TRIGGER trg_proj_unit_conv_ovr_updated
  BEFORE UPDATE ON public.project_unit_conversion_overrides
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();