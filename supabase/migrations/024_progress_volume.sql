-- 024_progress_volume.sql
-- Layer 6.5: volume aktual + target di progress history

ALTER TABLE public.progress_history
  ADD COLUMN IF NOT EXISTS volume_actual NUMERIC(15,4),
  ADD COLUMN IF NOT EXISTS volume_target NUMERIC(15,4);

-- Backfill: set volume_target dari tasks.volume untuk history existing
UPDATE public.progress_history ph
SET volume_target = t.volume
FROM public.tasks t
WHERE ph.task_id = t.id
  AND ph.volume_target IS NULL
  AND t.volume IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_progress_history_task_vol
  ON public.progress_history(task_id, volume_actual)
  WHERE volume_actual IS NOT NULL;