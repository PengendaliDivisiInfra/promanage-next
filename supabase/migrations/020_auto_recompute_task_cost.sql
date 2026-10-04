-- ============================================================
-- 020_auto_recompute_task_cost.sql
-- Auto-recompute tasks.cost dari assignments (Fase C.3)
-- Applied to production: 2026-10-05 (Session 20)
-- ============================================================

-- 1. Function: recompute cost 1 task dari assignments
CREATE OR REPLACE FUNCTION public.recompute_task_cost(p_task_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total NUMERIC;
BEGIN
  SELECT COALESCE(SUM(a.units * r.std_rate), 0)
  INTO v_total
  FROM public.assignments a
  JOIN public.resources r ON r.id = a.resource_id
  WHERE a.task_id = p_task_id;

  UPDATE public.tasks
  SET cost = v_total,
      updated_at = now()
  WHERE id = p_task_id AND COALESCE(cost, 0) IS DISTINCT FROM v_total;
END;
$$;

-- 2. Trigger function: wrap recompute saat assignment CRUD
CREATE OR REPLACE FUNCTION public.trg_recompute_cost_after_assignment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (TG_OP = 'DELETE') THEN
    PERFORM public.recompute_task_cost(OLD.task_id);
    RETURN OLD;
  ELSE
    PERFORM public.recompute_task_cost(NEW.task_id);
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_assignments_recompute_cost ON public.assignments;
CREATE TRIGGER trg_assignments_recompute_cost
  AFTER INSERT OR UPDATE OR DELETE ON public.assignments
  FOR EACH ROW EXECUTE FUNCTION public.trg_recompute_cost_after_assignment();

-- 3. Backfill: recompute semua task yang punya assignment
DO $$
DECLARE
  v_task_id UUID;
BEGIN
  FOR v_task_id IN (
    SELECT DISTINCT task_id FROM public.assignments
  ) LOOP
    PERFORM public.recompute_task_cost(v_task_id);
  END LOOP;
END $$;

-- 4. Verify
SELECT
  t.task_code,
  t.name,
  COALESCE(t.cost, 0) AS task_cost,
  COALESCE(SUM(a.units * r.std_rate), 0) AS assignment_total
FROM public.tasks t
LEFT JOIN public.assignments a ON a.task_id = t.id
LEFT JOIN public.resources r ON r.id = a.resource_id
WHERE t.ahsp_id IS NOT NULL
GROUP BY t.id, t.task_code, t.name, t.cost
ORDER BY t.task_code;