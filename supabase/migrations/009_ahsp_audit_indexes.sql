-- 009_ahsp_audit_indexes.sql
-- Add performance indexes to ahsp_audit_log for UI viewer (Fase 8.j)
-- Applied via Supabase SQL Editor on 2026-10-04
-- Commit: f3b69a1 + 3f5ff37

-- Pagination by created_at (primary sort)
CREATE INDEX IF NOT EXISTS idx_ahsp_audit_created_at
  ON ahsp_audit_log(created_at DESC);

-- Filter by action
CREATE INDEX IF NOT EXISTS idx_ahsp_audit_action
  ON ahsp_audit_log(action);

-- Filter by actor
CREATE INDEX IF NOT EXISTS idx_ahsp_audit_changed_by
  ON ahsp_audit_log(changed_by);

-- Join/filter by ahsp
CREATE INDEX IF NOT EXISTS idx_ahsp_audit_ahsp_id
  ON ahsp_audit_log(ahsp_id);

-- Composite: ahsp + sort (most common query pattern)
CREATE INDEX IF NOT EXISTS idx_ahsp_audit_ahsp_created
  ON ahsp_audit_log(ahsp_id, created_at DESC);

COMMENT ON TABLE ahsp_audit_log IS
  'Audit trail for master_ahsp changes. Populated by server actions (create/update/delete/duplicate/import).';