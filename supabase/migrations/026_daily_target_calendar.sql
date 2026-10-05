-- 026: kalender kerja per project
CREATE TABLE IF NOT EXISTS public.project_calendar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  calendar_date DATE NOT NULL,
  is_work_day BOOLEAN NOT NULL DEFAULT TRUE,
  day_weight NUMERIC(3,2) NOT NULL DEFAULT 1.0,
  is_holiday BOOLEAN NOT NULL DEFAULT FALSE,
  is_weather_downtime BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  UNIQUE (project_id, calendar_date)
);

CREATE INDEX IF NOT EXISTS idx_project_calendar_proj_date
  ON public.project_calendar(project_id, calendar_date);

CREATE INDEX IF NOT EXISTS idx_project_calendar_downtime
  ON public.project_calendar(project_id, calendar_date)
  WHERE is_weather_downtime = TRUE OR is_holiday = TRUE;

ALTER TABLE public.project_calendar ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pc_select ON public.project_calendar;
CREATE POLICY pc_select ON public.project_calendar
  FOR SELECT USING (
    project_id IN (
      SELECT project_id FROM public.project_members WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS pc_write ON public.project_calendar;
CREATE POLICY pc_write ON public.project_calendar
  FOR ALL USING (
    project_id IN (
      SELECT pm.project_id FROM public.project_members pm
      WHERE pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin', 'member')
    )
  );