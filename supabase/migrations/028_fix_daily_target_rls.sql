-- 028: fix RLS policies daily_targets + project_calendar

CREATE OR REPLACE FUNCTION public.user_is_project_member(p_project_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.project_members
    WHERE project_id = p_project_id
      AND user_id = auth.uid()
  );
$$;

-- Fix daily_targets
DROP POLICY IF EXISTS dt_select ON public.daily_targets;
DROP POLICY IF EXISTS dt_write ON public.daily_targets;
DROP POLICY IF EXISTS dt_insert ON public.daily_targets;
DROP POLICY IF EXISTS dt_update ON public.daily_targets;
DROP POLICY IF EXISTS dt_delete ON public.daily_targets;

CREATE POLICY dt_select ON public.daily_targets
  FOR SELECT USING (public.user_is_project_member(project_id));

CREATE POLICY dt_insert ON public.daily_targets
  FOR INSERT WITH CHECK (public.user_is_project_member(project_id));

CREATE POLICY dt_update ON public.daily_targets
  FOR UPDATE USING (public.user_is_project_member(project_id))
  WITH CHECK (public.user_is_project_member(project_id));

CREATE POLICY dt_delete ON public.daily_targets
  FOR DELETE USING (public.user_is_project_member(project_id));

-- Fix project_calendar
DROP POLICY IF EXISTS pc_select ON public.project_calendar;
DROP POLICY IF EXISTS pc_write ON public.project_calendar;
DROP POLICY IF EXISTS pc_insert ON public.project_calendar;
DROP POLICY IF EXISTS pc_update ON public.project_calendar;
DROP POLICY IF EXISTS pc_delete ON public.project_calendar;

CREATE POLICY pc_select ON public.project_calendar
  FOR SELECT USING (public.user_is_project_member(project_id));

CREATE POLICY pc_insert ON public.project_calendar
  FOR INSERT WITH CHECK (public.user_is_project_member(project_id));

CREATE POLICY pc_update ON public.project_calendar
  FOR UPDATE USING (public.user_is_project_member(project_id))
  WITH CHECK (public.user_is_project_member(project_id));

CREATE POLICY pc_delete ON public.project_calendar
  FOR DELETE USING (public.user_is_project_member(project_id));