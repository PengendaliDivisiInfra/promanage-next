-- ============================================================================
-- 011_hsd_project_specific.sql
-- Fase 8.k.1: Manual HSD entry per project + RBAC owner-only
-- ============================================================================

-- 1. Extend master_hsd dengan project scope
ALTER TABLE master_hsd
  ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS is_project_specific BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id);

-- 2. Index untuk lookup by project
CREATE INDEX IF NOT EXISTS idx_master_hsd_project
  ON master_hsd (project_id) WHERE is_project_specific = TRUE;

-- 3. Unique constraint: kode HSD unik per project
CREATE UNIQUE INDEX IF NOT EXISTS idx_master_hsd_project_code
  ON master_hsd (project_id, code)
  WHERE is_project_specific = TRUE AND project_id IS NOT NULL;

-- 4. RLS: HSD project-specific hanya visible oleh member project
DROP POLICY IF EXISTS "master_hsd_project_specific_access" ON master_hsd;
CREATE POLICY "master_hsd_project_specific_access"
  ON master_hsd FOR ALL
  USING (
    (is_project_specific = FALSE AND org_id = public.user_org_id())
    OR
    (is_project_specific = TRUE AND project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid()
    ))
  );

-- 5. Trigger: enforce owner-only untuk edit master_hsd nasional
CREATE OR REPLACE FUNCTION enforce_owner_only_master_hsd()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'UPDATE' OR TG_OP = 'DELETE') AND OLD.is_project_specific = FALSE THEN
    IF (SELECT role FROM profiles WHERE id = auth.uid()) != 'owner' THEN
      RAISE EXCEPTION 'Hanya Owner yang bisa mengubah Master HSD nasional';
    END IF;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_enforce_owner_master_hsd ON master_hsd;
CREATE TRIGGER trg_enforce_owner_master_hsd
  BEFORE UPDATE OR DELETE ON master_hsd
  FOR EACH ROW EXECUTE FUNCTION enforce_owner_only_master_hsd();

-- ============================================================================
-- 6. Fix: ganti unique constraint (org_id, code) global -> partial unique
-- ============================================================================
-- Sebelumnya: master_hsd_org_code_uniq berlaku global (semua row)
-- Problem: HSD manual project-specific (L-002) konflik dengan HSD nasional
-- Solusi: unique hanya untuk HSD nasional (is_project_specific = FALSE)

ALTER TABLE master_hsd 
  DROP CONSTRAINT IF EXISTS master_hsd_org_code_uniq;

CREATE UNIQUE INDEX IF NOT EXISTS master_hsd_org_code_national_uniq
  ON master_hsd (org_id, code)
  WHERE is_project_specific = FALSE;