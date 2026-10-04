-- 010_master_ahsp_custom_fields.sql
-- Add custom fields for Working Copy Manual Input (Fase 8.n)
-- Applied via Supabase SQL Editor on 2026-10-04

ALTER TABLE master_ahsp
  ADD COLUMN IF NOT EXISTS volume NUMERIC,
  ADD COLUMN IF NOT EXISTS volume_unit TEXT,
  ADD COLUMN IF NOT EXISTS related_ahsp_code TEXT;

COMMENT ON COLUMN master_ahsp.volume IS 'Default volume untuk Working Copy manual (Fase 8.n)';
COMMENT ON COLUMN master_ahsp.volume_unit IS 'Satuan volume (m3, kg, m2, dll)';
COMMENT ON COLUMN master_ahsp.related_ahsp_code IS 'Kode AHSP terkait (referensi silang)';