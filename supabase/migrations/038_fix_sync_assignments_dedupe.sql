-- ============================================================
-- 038_fix_sync_assignments_dedupe.sql
-- Session 40L
-- ============================================================
-- Bug:  sync_task_resources_to_assignments (018 / 019) melakukan
--       INSERT ... SELECT tanpa dedupe terhadap (task_id, resource_id).
--       Kalau ada HSD yang muncul lebih dari satu kali dalam satu AHSP
--       (mis. Bahan + Alat dengan hsd_id sama), SELECT menghasilkan
--       2+ row dengan key sama, sehingga ON CONFLICT gagal dengan
--       ERROR 21000 "ON CONFLICT DO UPDATE command cannot affect row
--       a second time".
--
-- Fix:  Bungkus SELECT sumber dengan CTE deduped yang GROUP BY
--       (task_id, resource_id) dan SUM(total_native). Ini
--       menggabungkan units dari HSD yang sama sebelum di-upsert.
--
-- Files:
--   - supabase/migrations/018_resource_assignment.sql (function asli)
--   - supabase/migrations/019_fix_resource_std_rate.sql (patch harga)
-- ============================================================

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

  -- 3a. Ensure resources row ada untuk (project_id, hsd_id)
  --     Priority harga: harsat_override > actual_price > base_price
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
    COALESCE(
      NULLIF((
        SELECT ac.harsat_override
        FROM public.ahsp_components ac
        WHERE ac.ahsp_id = t.ahsp_id
          AND ac.hsd_id  = tr.hsd_id
          AND ac.harsat_override IS NOT NULL
          AND ac.harsat_override > 0
        LIMIT 1
      ), 0),
      NULLIF(mh.actual_price, 0),
      NULLIF(mh.base_price, 0),
      0
    ),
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

  -- 3b. Upsert assignments — DEDUPE via CTE (fix bug 21000)
  --     units = SUM(total_native) kalau ada HSD duplikat dalam 1 task
  WITH deduped AS (
    SELECT
      tr.task_id,
      r.id AS resource_id,
      SUM(tr.total_native) AS units
    FROM public.task_resources tr
    JOIN public.tasks t ON t.id = tr.task_id
    JOIN public.resources r
      ON r.project_id = t.project_id
     AND r.hsd_id     = tr.hsd_id
    WHERE tr.task_id = p_task_id
    GROUP BY tr.task_id, r.id
  )
  INSERT INTO public.assignments (
    task_id, resource_id, units, work_hours, effort_driven, source
  )
  SELECT
    d.task_id,
    d.resource_id,
    d.units,
    v_duration,
    FALSE,
    'ahsp_auto'
  FROM deduped d
  ON CONFLICT (task_id, resource_id) DO UPDATE
    SET units      = EXCLUDED.units,
        work_hours = EXCLUDED.work_hours,
        updated_at = now()
  WHERE public.assignments.source = 'ahsp_auto';
END;
$$;

COMMENT ON FUNCTION public.sync_task_resources_to_assignments(UUID) IS
  'Session 40L (038): sync task_resources -> resources + assignments dengan dedupe (task_id, resource_id) untuk hindari ERROR 21000 pada HSD duplikat. Priority harga: harsat_override > actual_price > base_price.';