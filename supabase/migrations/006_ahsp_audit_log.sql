-- ============================================================
-- 006_ahsp_audit_log.sql
-- Audit trail untuk master_ahsp (Fase 5.f)
-- Reconstructed from production 2026-10-05 (Session 14)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.ahsp_audit_log (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ahsp_id     UUID NOT NULL REFERENCES public.master_ahsp(id) ON DELETE CASCADE,
  action      TEXT NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE')),
  changed_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  old_value   JSONB,
  new_value   JSONB,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- RLS
ALTER TABLE public.ahsp_audit_log ENABLE ROW LEVEL SECURITY;

-- Cleanup: drop ALL potential policy names (baik versi production maupun draft lama)
DROP POLICY IF EXISTS "ahsp_audit_log.Owner/admin can insert audit log" ON public.ahsp_audit_log;
DROP POLICY IF EXISTS "ahsp_audit_log.Users see own org audit log" ON public.ahsp_audit_log;
DROP POLICY IF EXISTS "Owner/admin can insert audit log" ON public.ahsp_audit_log;
DROP POLICY IF EXISTS "Users see own org audit log" ON public.ahsp_audit_log;
DROP POLICY IF EXISTS "Users view audit log in own org" ON public.ahsp_audit_log;
DROP POLICY IF EXISTS "Server can insert audit log" ON public.ahsp_audit_log;

-- Canonical policies (match production naming)
CREATE POLICY "Users see own org audit log" ON public.ahsp_audit_log
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.master_ahsp ma
      WHERE ma.id = ahsp_audit_log.ahsp_id
        AND ma.org_id = public.user_org_id()
    )
  );

CREATE POLICY "Owner/admin can insert audit log" ON public.ahsp_audit_log
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

COMMENT ON TABLE public.ahsp_audit_log IS
  'Audit trail for master_ahsp changes. Populated by server actions (create/update/delete/duplicate/import).';