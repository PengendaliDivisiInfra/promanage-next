-- ============================================================
-- 037_ahsp_components_sync_task_resources.sql
-- Session 40L
-- ============================================================
-- Tujuan:
--   Menutup gap cache stale pada task_resources saat user mengubah
--   harsat_override atau coefficient pada ahsp_components.
--
-- Konteks:
--   - task_resources adalah hasil "explosion" AHSP x volume task yang
--     di-cache di DB (unit_price, coefficient, total_native).
--   - Tanpa trigger ini, kalau harsat_override diubah SETELAH task
--     di-explode, nilai task_resources.unit_price tetap stale.
--   - Row Task Sheet (getTasksByProject section 5b) sudah resolve harga
--     live dari ahsp_components.harsat_override, jadi UI row sudah benar.
--   - Konsumen lain (Resource Graph, RAB export, snapshot, dialog RAP)
--     yang baca langsung task_resources.unit_price masih bisa melihat
--     harga lama. Trigger ini menyinkronkan cache tersebut.
--
-- Behavior:
--   AFTER UPDATE OF harsat_override, coefficient ON ahsp_components
--   FOR EACH ROW
--     -> UPDATE semua task_resources yang match (hsd_id + task.ahsp_id):
--          unit_price   = harsat_override (kalau > 0) else master_hsd.base_price
--          coefficient  = NEW.coefficient
--          total_native = task.volume * NEW.coefficient
--
-- Catatan:
--   - total_normalized tidak di-update (butuh unit conversion TS).
--   - Untuk re-explode penuh (conversion juga), jalankan "Recalc
--     Resource" dari UI Task Sheet.
-- ============================================================

CREATE OR REPLACE FUNCTION public.ahsp_components_sync_task_resources()
RETURNS TRIGGER AS $$
DECLARE
  v_fallback_price NUMERIC;
BEGIN
  -- Skip kalau tidak ada perubahan relevan
  IF NEW.harsat_override IS NOT DISTINCT FROM OLD.harsat_override
     AND NEW.coefficient    IS NOT DISTINCT FROM OLD.coefficient THEN
    RETURN NEW;
  END IF;

  -- Fallback price dari master_hsd
  SELECT base_price INTO v_fallback_price
  FROM public.master_hsd
  WHERE id = NEW.hsd_id;

  -- Sync task_resources
  UPDATE public.task_resources tr
  SET
    unit_price   = COALESCE(NULLIF(NEW.harsat_override, 0), v_fallback_price, tr.unit_price),
    coefficient  = NEW.coefficient,
    total_native = COALESCE(t.volume, 0) * NEW.coefficient
  FROM public.tasks t
  WHERE tr.task_id = t.id
    AND tr.hsd_id  = NEW.hsd_id
    AND t.ahsp_id  = NEW.ahsp_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ahsp_components_sync_task_resources ON public.ahsp_components;

CREATE TRIGGER trg_ahsp_components_sync_task_resources
  AFTER UPDATE OF harsat_override, coefficient ON public.ahsp_components
  FOR EACH ROW
  EXECUTE FUNCTION public.ahsp_components_sync_task_resources();

COMMENT ON FUNCTION public.ahsp_components_sync_task_resources() IS
  'Session 40L: Sync task_resources.unit_price / coefficient / total_native saat harsat_override atau coefficient ahsp_components berubah. Menutup gap cache stale.';