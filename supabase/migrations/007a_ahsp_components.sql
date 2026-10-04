-- ============================================================
-- 007a_ahsp_components.sql
-- Komponen AHSP (Fase 5) - list Bahan/Upah/Alat per AHSP
-- Reconstructed from production 2026-10-05 (Session 14)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.ahsp_components (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ahsp_id        UUID NOT NULL REFERENCES public.master_ahsp(id) ON DELETE CASCADE,
  hsd_id         UUID NOT NULL REFERENCES public.master_hsd(id) ON DELETE RESTRICT,
  component_type TEXT NOT NULL,
  coefficient    NUMERIC NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ahsp_components_ahsp ON public.ahsp_components(ahsp_id);
CREATE INDEX IF NOT EXISTS idx_ahsp_components_hsd  ON public.ahsp_components(hsd_id);

ALTER TABLE public.ahsp_components ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users see own components" ON public.ahsp_components;
CREATE POLICY "Users see own components" ON public.ahsp_components
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.master_ahsp ma
    WHERE ma.id = ahsp_components.ahsp_id
      AND ma.org_id = public.user_org_id()
  ));

DROP POLICY IF EXISTS "Users insert own components" ON public.ahsp_components;
CREATE POLICY "Users insert own components" ON public.ahsp_components
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM public.master_ahsp ma
    WHERE ma.id = ahsp_components.ahsp_id
      AND ma.org_id = public.user_org_id()
  ));

DROP POLICY IF EXISTS "Users update own components" ON public.ahsp_components;
CREATE POLICY "Users update own components" ON public.ahsp_components
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.master_ahsp ma
    WHERE ma.id = ahsp_components.ahsp_id
      AND ma.org_id = public.user_org_id()
  ));

DROP POLICY IF EXISTS "Users delete own components" ON public.ahsp_components;
CREATE POLICY "Users delete own components" ON public.ahsp_components
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM public.master_ahsp ma
    WHERE ma.id = ahsp_components.ahsp_id
      AND ma.org_id = public.user_org_id()
  ));