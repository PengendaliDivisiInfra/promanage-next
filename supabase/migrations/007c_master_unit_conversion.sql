-- ============================================================
-- 007c_master_unit_conversion.sql
-- Master konversi satuan (Fase 7.a) - default org-wide
-- Reconstructed from production 2026-10-05 (Session 14)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.master_unit_conversion (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  from_unit     TEXT NOT NULL,
  to_unit       TEXT NOT NULL,
  factor        NUMERIC NOT NULL,
  material_type TEXT,
  notes         TEXT,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_master_unit_conv_org
  ON public.master_unit_conversion(org_id);
CREATE INDEX IF NOT EXISTS idx_master_unit_conv_units
  ON public.master_unit_conversion(org_id, from_unit, to_unit);

ALTER TABLE public.master_unit_conversion ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users access own org unit conversion" ON public.master_unit_conversion;
CREATE POLICY "Users access own org unit conversion" ON public.master_unit_conversion
  FOR ALL USING (org_id = public.user_org_id())
  WITH CHECK (org_id = public.user_org_id());