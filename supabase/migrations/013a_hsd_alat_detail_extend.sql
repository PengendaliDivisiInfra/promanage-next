-- ============================================================
-- 013a_hsd_alat_detail_extend.sql
-- Fase 8.m: HSD Alat Otomatis (Tabel II.1 Pasal 9 SE DJBK 47/2026)
-- Add 18 kolom baru untuk formula HSD alat
-- Applied to production: 2026-10-05 (Session 12)
-- ============================================================

ALTER TABLE public.hsd_alat_detail
  ADD COLUMN IF NOT EXISTS harga_pokok             NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS nilai_sisa_pct          NUMERIC NOT NULL DEFAULT 10,
  ADD COLUMN IF NOT EXISTS umur_ekonomis_tahun     INTEGER NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS jam_operasi_per_tahun   INTEGER NOT NULL DEFAULT 2000,
  ADD COLUMN IF NOT EXISTS faktor_angsuran         NUMERIC NOT NULL DEFAULT 0.3,
  ADD COLUMN IF NOT EXISTS rate_asuransi_pct       NUMERIC NOT NULL DEFAULT 0.5,
  ADD COLUMN IF NOT EXISTS harga_bahan_bakar       NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS konsumsi_bahan_bakar    NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS harga_pelumas           NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS konsumsi_pelumas        NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS biaya_perawatan_pct     NUMERIC NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS biaya_perbaikan_pct     NUMERIC NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS upah_operator           NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS upah_pembantu           NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS jumlah_pembantu         INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS faktor_efisiensi        NUMERIC NOT NULL DEFAULT 0.83,
  ADD COLUMN IF NOT EXISTS calculated_hsd          NUMERIC,
  ADD COLUMN IF NOT EXISTS last_calculated_at      TIMESTAMPTZ;

COMMENT ON COLUMN public.hsd_alat_detail.calculated_hsd IS
  'HSD terhitung = (biaya_pasti + biaya_operasi) / faktor_efisiensi';
COMMENT ON COLUMN public.hsd_alat_detail.faktor_angsuran IS
  'Faktor angsuran modal (i) untuk fixed cost Tabel II.1';
COMMENT ON COLUMN public.hsd_alat_detail.rate_asuransi_pct IS
  'Rate asuransi & pajak (% per tahun dari harga pokok)';