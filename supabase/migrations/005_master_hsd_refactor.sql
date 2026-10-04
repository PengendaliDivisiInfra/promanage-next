-- ============================================================
-- 005_master_hsd_refactor.sql
-- Refactor master_hsd: per-project -> per-org
-- Reconstructed from production 2026-10-05 (Session 14)
-- ============================================================

-- 1. Rename kolom legacy (idempotent)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='master_hsd'
               AND column_name='hsd_code') THEN
    ALTER TABLE public.master_hsd RENAME COLUMN hsd_code TO code;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='master_hsd'
               AND column_name='component') THEN
    ALTER TABLE public.master_hsd RENAME COLUMN component TO name;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='master_hsd'
               AND column_name='harga_ahsp') THEN
    ALTER TABLE public.master_hsd RENAME COLUMN harga_ahsp TO base_price;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='master_hsd'
               AND column_name='harga_aktual') THEN
    ALTER TABLE public.master_hsd RENAME COLUMN harga_aktual TO actual_price;
  END IF;
END $$;

-- 2. Drop legacy columns
ALTER TABLE public.master_hsd
  DROP COLUMN IF EXISTS deviation,
  DROP COLUMN IF EXISTS deviation_pct,
  DROP COLUMN IF EXISTS status,
  DROP COLUMN IF EXISTS usage_count,
  DROP COLUMN IF EXISTS updated_by;

-- 3. Add new columns
ALTER TABLE public.master_hsd
  ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- 4. Backfill org_id
UPDATE public.master_hsd mh
SET org_id = (SELECT p.org_id FROM public.projects p WHERE p.id = mh.project_id)
WHERE org_id IS NULL AND project_id IS NOT NULL;

-- 5. Set NOT NULL (hanya jika data siap)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.master_hsd WHERE org_id IS NULL) THEN
    BEGIN
      ALTER TABLE public.master_hsd ALTER COLUMN org_id SET NOT NULL;
    EXCEPTION WHEN OTHERS THEN
      RAISE NOTICE 'Skip org_id NOT NULL: %', SQLERRM;
    END;
  END IF;
END $$;

-- 6. project_id nullable (org-wide vs project-specific)
ALTER TABLE public.master_hsd ALTER COLUMN project_id DROP NOT NULL;

-- 7. Indexes
CREATE INDEX IF NOT EXISTS idx_master_hsd_org ON public.master_hsd(org_id);
CREATE INDEX IF NOT EXISTS idx_master_hsd_org_code ON public.master_hsd(org_id, code);
CREATE INDEX IF NOT EXISTS idx_master_hsd_category ON public.master_hsd(org_id, category);

-- 8. Trigger updated_at (jika belum ada)
DROP TRIGGER IF EXISTS trg_master_hsd_updated_at ON public.master_hsd;
CREATE TRIGGER trg_master_hsd_updated_at
  BEFORE UPDATE ON public.master_hsd
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();