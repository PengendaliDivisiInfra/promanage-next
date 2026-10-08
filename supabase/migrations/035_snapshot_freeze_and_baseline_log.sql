-- ============================================================
-- Migration: 035 -- Snapshot Freeze + Baseline Change Log
-- Purpose: IPMR Format 3 (Baseline Log) + ANSI/EIA-748 Snapshot Freeze
-- Run in Supabase Studio > SQL Editor
-- ============================================================

-- ============================================================
-- 1. evm_snapshots -- tambah kolom freeze
-- ============================================================
ALTER TABLE public.evm_snapshots
  ADD COLUMN IF NOT EXISTS is_frozen BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS frozen_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS frozen_by UUID REFERENCES public.profiles(id);

CREATE INDEX IF NOT EXISTS evm_snapshots_frozen_idx
  ON public.evm_snapshots (project_id, is_frozen);

-- Trigger: cegah UPDATE saat is_frozen=true kecuali unfreeze
CREATE OR REPLACE FUNCTION public.evm_snapshots_block_frozen_update()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.is_frozen = true THEN
    -- hanya boleh setting is_frozen=false (unfreeze); field lain wajib sama
    IF NEW.is_frozen = false
       AND NEW.ev = OLD.ev
       AND NEW.pv = OLD.pv
       AND NEW.ac = OLD.ac
       AND NEW.spi = OLD.spi
       AND COALESCE(NEW.cpi, -1) = COALESCE(OLD.cpi, -1)
    THEN
      RETURN NEW;
    END IF;
    RAISE EXCEPTION 'Snapshot bulan % sudah di-freeze dan tidak dapat diubah.', OLD.month_key;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_evm_snapshots_block_frozen_update ON public.evm_snapshots;
CREATE TRIGGER trg_evm_snapshots_block_frozen_update
  BEFORE UPDATE ON public.evm_snapshots
  FOR EACH ROW EXECUTE FUNCTION public.evm_snapshots_block_frozen_update();

-- Trigger: cegah DELETE saat is_frozen=true
CREATE OR REPLACE FUNCTION public.evm_snapshots_block_frozen_delete()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.is_frozen = true THEN
    RAISE EXCEPTION 'Snapshot bulan % sudah di-freeze dan tidak dapat dihapus.', OLD.month_key;
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_evm_snapshots_block_frozen_delete ON public.evm_snapshots;
CREATE TRIGGER trg_evm_snapshots_block_frozen_delete
  BEFORE DELETE ON public.evm_snapshots
  FOR EACH ROW EXECUTE FUNCTION public.evm_snapshots_block_frozen_delete();

-- ============================================================
-- 2. baseline_change_log -- IPMR Format 3
-- ============================================================
CREATE TABLE IF NOT EXISTS public.baseline_change_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  from_slot INTEGER NOT NULL,
  to_slot INTEGER NOT NULL,
  change_type TEXT NOT NULL CHECK (change_type IN ('scope', 'price', 'time', 'hybrid')),
  sk_number TEXT NOT NULL,
  sk_date DATE,
  reason TEXT NOT NULL,
  approver_name TEXT,
  approved_at DATE,
  summary JSONB,
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS baseline_change_log_project_idx
  ON public.baseline_change_log (project_id, created_at DESC);

ALTER TABLE public.baseline_change_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS baseline_change_log_read ON public.baseline_change_log;
CREATE POLICY baseline_change_log_read ON public.baseline_change_log
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = baseline_change_log.project_id
        AND (
          p.org_id IN (SELECT org_id FROM public.profiles WHERE id = auth.uid())
          OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = p.id AND pm.user_id = auth.uid()
          )
        )
    )
  );

DROP POLICY IF EXISTS baseline_change_log_write ON public.baseline_change_log;
CREATE POLICY baseline_change_log_write ON public.baseline_change_log
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = baseline_change_log.project_id
        AND (
          p.org_id IN (SELECT org_id FROM public.profiles WHERE id = auth.uid())
          OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = p.id AND pm.user_id = auth.uid()
          )
        )
    )
  );

COMMENT ON TABLE public.baseline_change_log IS
  'IPMR Format 3 -- Baseline Change Log (Hybrid: auto-diff + form SK/Adendum manual).';

COMMENT ON COLUMN public.evm_snapshots.is_frozen IS
  'ANSI/EIA-748 -- snapshot bulan lalu tidak boleh diubah. Trigger akan reject UPDATE.';