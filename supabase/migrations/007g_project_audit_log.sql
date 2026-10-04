-- ============================================================
-- 007g_project_audit_log.sql
-- Audit trail project-level (Fase 8.a - multi-user)
-- Reconstructed from production 2026-10-05 (Session 14)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.project_audit_log (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  actor_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action     TEXT NOT NULL,
  reason     TEXT,
  metadata   JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_project_audit_log_project
  ON public.project_audit_log(project_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_audit_log_actor
  ON public.project_audit_log(actor_id);

ALTER TABLE public.project_audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owners see all audit logs" ON public.project_audit_log;
CREATE POLICY "Owners see all audit logs" ON public.project_audit_log
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = project_audit_log.project_id
      AND pm.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "Owners create audit logs" ON public.project_audit_log;
CREATE POLICY "Owners create audit logs" ON public.project_audit_log
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

COMMENT ON TABLE public.project_audit_log IS
  'Audit trail for project-level changes (member add/remove, role changes, archive).';