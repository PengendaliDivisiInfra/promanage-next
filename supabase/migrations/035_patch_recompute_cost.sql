-- Session 32: Patch recompute_task_cost — skip kalau cost_manual=true
CREATE OR REPLACE FUNCTION public.recompute_task_cost(p_task_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total NUMERIC;
  v_is_manual BOOLEAN;
BEGIN
  SELECT COALESCE(cost_manual, false)
  INTO v_is_manual
  FROM public.tasks
  WHERE id = p_task_id;

  IF v_is_manual = true THEN
    RETURN;
  END IF;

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