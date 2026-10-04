-- ============================================================
-- Fix: std_rate = 0 di resources
-- Root cause: COALESCE(actual_price, base_price, 0) — actual_price
-- default 0 (bukan NULL), jadi COALESCE balik 0.
-- ============================================================

-- 1. Update existing resources dengan harga dari master_hsd
UPDATE public.resources r
SET std_rate = CASE
  WHEN mh.actual_price IS NOT NULL AND mh.actual_price > 0 THEN mh.actual_price
  WHEN mh.base_price IS NOT NULL AND mh.base_price > 0 THEN mh.base_price
  ELSE 0
END
FROM public.master_hsd mh
WHERE r.hsd_id = mh.id
  AND r.std_rate = 0;

-- 2. Fix trigger function (re-create dengan logic baru)
CREATE OR REPLACE FUNCTION public.sync_task_resources_to_assignments(p_task_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_project_id UUID;
  v_duration   NUMERIC;
BEGIN
  SELECT project_id, COALESCE(duration_days, 1) * 8
  INTO v_project_id, v_duration
  FROM public.tasks
  WHERE id = p_task_id;

  IF v_project_id IS NULL THEN
    RETURN;
  END IF;

  INSERT INTO public.resources (
    project_id, hsd_id, name, type, unit, std_rate,
    resource_code, code, category, source, is_ahsp_generated, is_active
  )
  SELECT DISTINCT
    t.project_id,
    tr.hsd_id,
    mh.name,
    CASE mh.category
      WHEN 'Upah'  THEN 'Work'
      WHEN 'Bahan' THEN 'Material'
      WHEN 'Alat'  THEN 'Work'
      ELSE 'Material'
    END,
    mh.unit,
    CASE
      WHEN mh.actual_price IS NOT NULL AND mh.actual_price > 0 THEN mh.actual_price
      WHEN mh.base_price IS NOT NULL AND mh.base_price > 0 THEN mh.base_price
      ELSE 0
    END,
    mh.code,
    mh.code,
    mh.category,
    'ahsp_auto',
    TRUE,
    TRUE
  FROM public.task_resources tr
  JOIN public.tasks t   ON t.id = tr.task_id
  JOIN public.master_hsd mh ON mh.id = tr.hsd_id
  WHERE tr.task_id = p_task_id
  ON CONFLICT (project_id, hsd_id) WHERE hsd_id IS NOT NULL DO NOTHING;

  INSERT INTO public.assignments (
    task_id, resource_id, units, work_hours, effort_driven, source
  )
  SELECT
    tr.task_id,
    r.id,
    tr.total_native,
    v_duration,
    FALSE,
    'ahsp_auto'
  FROM public.task_resources tr
  JOIN public.tasks t ON t.id = tr.task_id
  JOIN public.resources r
    ON r.project_id = t.project_id
   AND r.hsd_id = tr.hsd_id
  WHERE tr.task_id = p_task_id
  ON CONFLICT (task_id, resource_id) DO UPDATE
    SET units      = EXCLUDED.units,
        work_hours = EXCLUDED.work_hours,
        updated_at = now()
  WHERE public.assignments.source = 'ahsp_auto';
END;
$$;

-- 3. Verify
SELECT code, name, category, std_rate, source
FROM public.resources
ORDER BY category, code;