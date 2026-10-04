-- ============================================================
-- 016_extend_kolom_alat.sql
-- Extend master_alat_produktivitas dengan 11 kolom spesifik alat
-- Applied to production: 2026-10-05
-- ============================================================

ALTER TABLE public.master_alat_produktivitas
  ADD COLUMN IF NOT EXISTS cycle_time_menit NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS blade_height     NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS blade_length     NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS roller_width     NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS roller_speed     NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS layer_thickness  NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS n_passes         INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS grader_speed     NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS effective_width  NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS overlap_width    NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS pump_debit       NUMERIC DEFAULT 0;

COMMENT ON COLUMN public.master_alat_produktivitas.cycle_time_menit IS
  'Ts dalam MENIT (per PUPR refactor)';
COMMENT ON COLUMN public.master_alat_produktivitas.n_passes IS
  'Jumlah lintasan roller (N)';
COMMENT ON COLUMN public.master_alat_produktivitas.pump_debit IS
  'Debit pompa (m3/menit) untuk water pump';