-- ============================================================
-- 017_pompa_simulasi.sql
-- Simulasi head loss pompa (Fase 8.h)
-- Applied to production: 2026-10-05
-- ============================================================

CREATE TABLE IF NOT EXISTS public.pompa_simulasi (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  nama         TEXT NOT NULL,
  deskripsi    TEXT,
  pompa_data   JSONB NOT NULL DEFAULT '{}'::jsonb,
  pipa_data    JSONB NOT NULL DEFAULT '[]'::jsonb,
  fitting_data JSONB NOT NULL DEFAULT '[]'::jsonb,
  fluida_data  JSONB NOT NULL DEFAULT '{}'::jsonb,
  static_head  JSONB NOT NULL DEFAULT '{}'::jsonb,
  hasil        JSONB,
  created_by   UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pompa_sim_project
  ON public.pompa_simulasi USING btree (project_id);

ALTER TABLE public.pompa_simulasi ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pompa_sim_select" ON public.pompa_simulasi;
CREATE POLICY "pompa_sim_select" ON public.pompa_simulasi
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = pompa_simulasi.project_id
      AND pm.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "pompa_sim_insert" ON public.pompa_simulasi;
CREATE POLICY "pompa_sim_insert" ON public.pompa_simulasi
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = pompa_simulasi.project_id
      AND pm.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "pompa_sim_update" ON public.pompa_simulasi;
CREATE POLICY "pompa_sim_update" ON public.pompa_simulasi
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = pompa_simulasi.project_id
      AND pm.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "pompa_sim_delete" ON public.pompa_simulasi;
CREATE POLICY "pompa_sim_delete" ON public.pompa_simulasi
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = pompa_simulasi.project_id
      AND pm.user_id = auth.uid()
  ));

DROP TRIGGER IF EXISTS trg_pompa_sim_updated ON public.pompa_simulasi;
CREATE TRIGGER trg_pompa_sim_updated
  BEFORE UPDATE ON public.pompa_simulasi
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();