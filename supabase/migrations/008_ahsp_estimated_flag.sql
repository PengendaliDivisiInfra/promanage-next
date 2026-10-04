-- ============================================================
-- Fase 8.c.2 — Audit trail AHSP (estimated vs verified)
-- ============================================================

ALTER TABLE public.master_ahsp
  ADD COLUMN IF NOT EXISTS estimated BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS estimated_from TEXT;

COMMENT ON COLUMN public.master_ahsp.estimated IS
  'TRUE jika AHSP ini hasil sintesis (bukan dari PDF SE 47/2026 asli)';
COMMENT ON COLUMN public.master_ahsp.estimated_from IS
  'Kode AHSP sumber jika estimated=TRUE (proxy synthesis 8.c)';

CREATE INDEX IF NOT EXISTS idx_master_ahsp_estimated
  ON public.master_ahsp(org_id, estimated)
  WHERE estimated = TRUE;