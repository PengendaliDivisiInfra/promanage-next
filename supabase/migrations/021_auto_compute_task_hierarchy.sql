-- ============================================================
-- 021_auto_compute_task_hierarchy.sql
-- Auto-compute tasks.is_summary + outline_level dari WBS
-- Applied to production: 2026-10-05 (Session 20)
-- ============================================================

CREATE OR REPLACE FUNCTION public.recompute_project_hierarchy(p_project_id UUID)
RETURNS TABLE(updated_summary INT, updated_level INT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated_summary INT := 0;
  v_updated_level INT := 0;
BEGIN
  -- Recompute outline_level dari WBS depth
  WITH computed AS (
    SELECT id,
           CASE
             WHEN wbs IS NULL OR wbs = '' THEN 1
             ELSE array_length(string_to_array(wbs, '.'), 1)
           END AS new_level
    FROM public.tasks
    WHERE project_id = p_project_id
  )
  UPDATE public.tasks t
  SET outline_level = c.new_level
  FROM computed c
  WHERE t.id = c.id AND COALESCE(t.outline_level, 0) != c.new_level;
  GET DIAGNOSTICS v_updated_level = ROW_COUNT;

  -- Recompute is_summary (punya child via WBS prefix)
  WITH computed AS (
    SELECT t1.id,
           EXISTS (
             SELECT 1 FROM public.tasks t2
             WHERE t2.project_id = t1.project_id
               AND t2.id != t1.id
               AND (
                 t2.parent_task_id = t1.id
                 OR (
                   t1.wbs IS NOT NULL AND t1.wbs != ''
                   AND t2.wbs IS NOT NULL
                   AND t2.wbs LIKE t1.wbs || '.%'
                 )
               )
           ) AS has_children
    FROM public.tasks t1
    WHERE t1.project_id = p_project_id
  )
  UPDATE public.tasks t
  SET is_summary = c.has_children
  FROM computed c
  WHERE t.id = c.id AND COALESCE(t.is_summary, false) != c.has_children;
  GET DIAGNOSTICS v_updated_summary = ROW_COUNT;

  RETURN QUERY SELECT v_updated_summary, v_updated_level;
END;
$$;

-- Trigger: auto-recompute saat task CRUD
CREATE OR REPLACE FUNCTION public.trg_recompute_hierarchy_after_task()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_project_id UUID;
BEGIN
  v_project_id := COALESCE(NEW.project_id, OLD.project_id);
  IF v_project_id IS NOT NULL THEN
    PERFORM public.recompute_project_hierarchy(v_project_id);
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_tasks_recompute_hierarchy ON public.tasks;
CREATE TRIGGER trg_tasks_recompute_hierarchy
  AFTER INSERT OR UPDATE OF wbs, parent_task_id OR DELETE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.trg_recompute_hierarchy_after_task();

-- Backfill existing projects
DO $$
DECLARE
  v_pid UUID;
  v_result RECORD;
BEGIN
  FOR v_pid IN (SELECT id FROM public.projects) LOOP
    SELECT * INTO v_result FROM public.recompute_project_hierarchy(v_pid);
    RAISE NOTICE 'Project %: summary=%, level=%', v_pid, v_result.updated_summary, v_result.updated_level;
  END LOOP;
END $$;