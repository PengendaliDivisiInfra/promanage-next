-- Migration 040: Indirect Costs + Contingency + RLS
-- Applied: 2026-10-17
-- Project: ProManage (zhcfpwkwbwarlzgqcsua)

CREATE TABLE IF NOT EXISTS project_indirect_costs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN (
    'gaji','smkk','mess','asuransi','mobilisasi','bank_jaminan','lainnya'
  )),
  label text,
  amount numeric(18,2) NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_indirect_costs_project
  ON project_indirect_costs(project_id);

ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS contingency_pct numeric(5,2) DEFAULT 5.00;

-- RLS
ALTER TABLE project_indirect_costs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "indirect_costs_select" ON project_indirect_costs;
DROP POLICY IF EXISTS "indirect_costs_insert" ON project_indirect_costs;
DROP POLICY IF EXISTS "indirect_costs_update" ON project_indirect_costs;
DROP POLICY IF EXISTS "indirect_costs_delete" ON project_indirect_costs;

CREATE POLICY "indirect_costs_select" ON project_indirect_costs FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM project_members pm
      WHERE pm.project_id = project_indirect_costs.project_id
        AND pm.user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.is_super_admin = true)
  );

CREATE POLICY "indirect_costs_insert" ON project_indirect_costs FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM project_members pm
      WHERE pm.project_id = project_indirect_costs.project_id
        AND pm.user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.is_super_admin = true)
  );

CREATE POLICY "indirect_costs_update" ON project_indirect_costs FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM project_members pm
      WHERE pm.project_id = project_indirect_costs.project_id
        AND pm.user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.is_super_admin = true)
  );

CREATE POLICY "indirect_costs_delete" ON project_indirect_costs FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM project_members pm
      WHERE pm.project_id = project_indirect_costs.project_id
        AND pm.user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.is_super_admin = true)
  );