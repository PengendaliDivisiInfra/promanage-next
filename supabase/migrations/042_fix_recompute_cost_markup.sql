-- Migration 042: Fix recompute_task_cost to apply PUPR mark-up
-- Session 40AC — Applied 2026-10-17
--
-- FIXES: Task cost now includes mark-up (biaya_umum + profit + smkk + overhead)
-- Impact: All tasks cost × (1 + markup_pct/100)
-- Verified: T201 1,370,089,136.25 → 1,644,106,963.50 (+20%)
--
-- NOTE: Full recompute executed 2026-10-17, triggered transient Error 1102
-- on /reports/rab (heavy aggregation) for ~30 min. Auto-resolved.

CREATE OR REPLACE FUNCTION public.recompute_task_cost(p_task_id uuid)
RETURNS void AS $$
DECLARE
  v_total NUMERIC;
  v_is_manual BOOLEAN;
  v_ahsp_id uuid;
  v_markup_pct NUMERIC;
BEGIN
  -- Guard: skip kalau user sudah override manual
  SELECT COALESCE(cost_manual, false), ahsp_id
  INTO v_is_manual, v_ahsp_id
  FROM public.tasks
  WHERE id = p_task_id;

  IF v_is_manual = true THEN RETURN; END IF;

  -- Subtotal raw (dari assignments)
  SELECT COALESCE(SUM(a.units * r.std_rate), 0) INTO v_total
  FROM public.assignments a
  JOIN public.resources r ON r.id = a.resource_id
  WHERE a.task_id = p_task_id;

  -- Mark-up dari master_ahsp
  SELECT COALESCE(biaya_umum_pct, 0) + COALESCE(profit_pct, 0)
       + COALESCE(smkk_pct, 0) + COALESCE(overhead_pct, 0)
  INTO v_markup_pct
  FROM public.master_ahsp
  WHERE id = v_ahsp_id;

  v_total := v_total * (1 + COALESCE(v_markup_pct, 0) / 100);

  UPDATE public.tasks
  SET cost = v_total,
      updated_at = now()
  WHERE id = p_task_id
    AND COALESCE(cost, 0) IS DISTINCT FROM v_total;
END;
$$ LANGUAGE plpgsql;

-- Full recompute (untuk fresh install / re-run)
-- DO $$ DECLARE r RECORD; BEGIN
--   FOR r IN SELECT id FROM tasks WHERE is_summary = false LOOP
--     PERFORM recompute_task_cost(r.id);
--   END LOOP;
-- END $$;