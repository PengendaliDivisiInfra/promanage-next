-- ============================================================
-- 018_resource_assignment.sql
-- MS Project-style Resource Assignment (Fase B)
-- Hybrid: auto dari AHSP + override manual user
-- Applied to production: 2026-10-05 (Session 16)
-- ============================================================

-- ============================================================
-- 1. EXTEND resources (project-scoped master dari AHSP)
-- ============================================================
ALTER TABLE public.resources
  ADD COLUMN IF NOT EXISTS hsd_id    UUID REFERENCES public.master_hsd(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS category  TEXT,
  ADD COLUMN IF NOT EXISTS source    TEXT NOT NULL DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

CREATE INDEX IF NOT EXISTS idx_resources_hsd
  ON public.resources(hsd_id);
CREATE INDEX IF NOT EXISTS idx_resources_project_category
  ON public.resources(project_id, category);

-- Unique: 1 resource per (project, hsd_id) — hindari duplikat
CREATE UNIQUE INDEX IF NOT EXISTS uniq_resources_project_hsd
  ON public.resources(project_id, hsd_id)
  WHERE hsd_id IS NOT NULL;

-- ============================================================
-- 2. EXTEND assignments (support override + source tracking)
-- ============================================================
ALTER TABLE public.assignments
  ADD COLUMN IF NOT EXISTS source               TEXT NOT NULL DEFAULT 'ahsp_auto',
  ADD COLUMN IF NOT EXISTS override_coefficient NUMERIC,
  ADD COLUMN IF NOT EXISTS created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at           TIMESTAMPTZ NOT NULL DEFAULT now();

-- Trigger updated_at
DROP TRIGGER IF EXISTS trg_assignments_updated ON public.assignments;
CREATE TRIGGER trg_assignments_updated
  BEFORE UPDATE ON public.assignments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 3. FUNCTION: sync task_resources -> resources + assignments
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
  -- Dapatkan project_id + durasi task
  SELECT project_id, COALESCE(duration_days, 1) * 8
  INTO v_project_id, v_duration
  FROM public.tasks
  WHERE id = p_task_id;

  IF v_project_id IS NULL THEN
    RETURN;
  END IF;

  -- 3a. Insert unique resources (per project+hsd_id)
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
    COALESCE(mh.actual_price, mh.base_price, 0),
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

  -- 3b. Insert/update assignments (task <-> resource)
  -- units = coefficient * volume (= total_native)
  -- work_hours = duration_days * 8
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

-- ============================================================
-- 4. TRIGGER: auto-sync setelah task_resources berubah
-- ============================================================
CREATE OR REPLACE FUNCTION public.trg_sync_assignments_after_explode()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') THEN
    PERFORM public.sync_task_resources_to_assignments(NEW.task_id);
    RETURN NEW;
  ELSIF (TG_OP = 'DELETE') THEN
    PERFORM public.sync_task_resources_to_assignments(OLD.task_id);
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_task_resources_sync ON public.task_resources;
CREATE TRIGGER trg_task_resources_sync
  AFTER INSERT OR UPDATE OR DELETE ON public.task_resources
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_assignments_after_explode();

-- ============================================================
-- 5. RLS: drop existing, recreate pakai project_members
-- ============================================================
ALTER TABLE public.resources   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

-- resources
DROP POLICY IF EXISTS "Users access own org resources" ON public.resources;
DROP POLICY IF EXISTS "Users access project resources" ON public.resources;
CREATE POLICY "Users access project resources" ON public.resources
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = resources.project_id
      AND pm.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = resources.project_id
      AND pm.user_id = auth.uid()
  ));

-- assignments
DROP POLICY IF EXISTS "Users access own org assignments" ON public.assignments;
DROP POLICY IF EXISTS "Users access task assignments" ON public.assignments;
CREATE POLICY "Users access task assignments" ON public.assignments
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.tasks t
    JOIN public.project_members pm ON pm.project_id = t.project_id
    WHERE t.id = assignments.task_id
      AND pm.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.tasks t
    JOIN public.project_members pm ON pm.project_id = t.project_id
    WHERE t.id = assignments.task_id
      AND pm.user_id = auth.uid()
  ));

-- ============================================================
-- 6. BACKFILL: sync semua existing task_resources (6 rows)
-- ============================================================
DO $$
DECLARE
  v_task_id UUID;
BEGIN
  FOR v_task_id IN (
    SELECT DISTINCT task_id FROM public.task_resources
  ) LOOP
    PERFORM public.sync_task_resources_to_assignments(v_task_id);
  END LOOP;
END $$;