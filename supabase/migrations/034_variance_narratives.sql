-- ============================================================
-- Migration: 034 -- variance_narratives
-- Purpose: IPMR Format 4 -- Narrative & Variance Analysis
-- Run in Supabase Studio > SQL Editor
-- ============================================================

CREATE TABLE IF NOT EXISTS public.variance_narratives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  month_key TEXT NOT NULL, -- YYYY-MM
  wbs_code TEXT NOT NULL DEFAULT '_PROJECT_', -- '_PROJECT_' = project-level
  wbs_name TEXT,
  metric_type TEXT NOT NULL CHECK (metric_type IN ('spi', 'cpi', 'sv', 'cv')),
  metric_value NUMERIC,
  threshold_type TEXT NOT NULL CHECK (threshold_type IN ('low_critical', 'low_warning', 'high_critical', 'high_warning')),
  severity TEXT NOT NULL CHECK (severity IN ('critical', 'warning')),
  root_cause TEXT,
  corrective_action TEXT,
  target_resolution_date DATE,
  responsible_party TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'approved')),
  submitted_at TIMESTAMPTZ,
  submitted_by UUID REFERENCES public.profiles(id),
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT variance_narratives_unique UNIQUE (project_id, month_key, wbs_code, metric_type)
);

CREATE INDEX IF NOT EXISTS variance_narratives_project_month_idx
  ON public.variance_narratives (project_id, month_key DESC);

ALTER TABLE public.variance_narratives ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS variance_narratives_read ON public.variance_narratives;
CREATE POLICY variance_narratives_read ON public.variance_narratives
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = variance_narratives.project_id
        AND (
          p.org_id IN (SELECT org_id FROM public.profiles WHERE id = auth.uid())
          OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = p.id AND pm.user_id = auth.uid()
          )
        )
    )
  );

DROP POLICY IF EXISTS variance_narratives_write ON public.variance_narratives;
CREATE POLICY variance_narratives_write ON public.variance_narratives
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = variance_narratives.project_id
        AND (
          p.org_id IN (SELECT org_id FROM public.profiles WHERE id = auth.uid())
          OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = p.id AND pm.user_id = auth.uid()
          )
        )
    )
  );

COMMENT ON TABLE public.variance_narratives IS
  'IPMR Format 4 -- Narrative & Variance Analysis. Wajib diisi PM saat variance melewati threshold.';