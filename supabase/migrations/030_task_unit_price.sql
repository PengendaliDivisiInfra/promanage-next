-- 030: add unit_price to tasks
-- Bobot EVM fallback (kalau volume x unit_price langsung)

ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS unit_price NUMERIC(15,2);

-- Backfill existing
UPDATE public.tasks
SET unit_price = ROUND(cost / NULLIF(volume, 0), 2)
WHERE volume > 0 AND cost > 0 AND unit_price IS NULL;