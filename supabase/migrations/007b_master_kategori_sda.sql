-- ============================================================
-- 007b_master_kategori_sda.sql
-- Master 10 kategori SDA (Fase 5)
-- Reconstructed from production 2026-10-05 (Session 14)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.master_kategori_sda (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  code        TEXT NOT NULL,
  name        TEXT NOT NULL,
  description TEXT,
  is_active   BOOLEAN DEFAULT true,
  sort_order  INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_master_kategori_sda_org_code
  ON public.master_kategori_sda(org_id, code);

ALTER TABLE public.master_kategori_sda ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users see own org kategori SDA" ON public.master_kategori_sda;
CREATE POLICY "Users see own org kategori SDA" ON public.master_kategori_sda
  FOR SELECT USING (org_id = public.user_org_id());

DROP POLICY IF EXISTS "Users insert own org kategori SDA" ON public.master_kategori_sda;
CREATE POLICY "Users insert own org kategori SDA" ON public.master_kategori_sda
  FOR INSERT WITH CHECK (org_id = public.user_org_id());

DROP POLICY IF EXISTS "Users update own org kategori SDA" ON public.master_kategori_sda;
CREATE POLICY "Users update own org kategori SDA" ON public.master_kategori_sda
  FOR UPDATE USING (org_id = public.user_org_id());

DROP TRIGGER IF EXISTS trg_master_kategori_sda_updated ON public.master_kategori_sda;
CREATE TRIGGER trg_master_kategori_sda_updated
  BEFORE UPDATE ON public.master_kategori_sda
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();