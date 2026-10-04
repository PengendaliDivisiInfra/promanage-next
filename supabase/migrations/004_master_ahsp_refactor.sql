-- ============================================================
-- 004_master_ahsp_refactor.sql
-- Refactor master_ahsp: per-project -> per-org + working copy
-- Reconstructed from production 2026-10-05 (Session 14)
-- ============================================================

-- 1. Rename kolom legacy (idempotent)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='master_ahsp'
               AND column_name='wbs') THEN
    ALTER TABLE public.master_ahsp RENAME COLUMN wbs TO ahsp_code;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='master_ahsp'
               AND column_name='category') THEN
    ALTER TABLE public.master_ahsp RENAME COLUMN category TO sda_category;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='master_ahsp'
               AND column_name='component') THEN
    ALTER TABLE public.master_ahsp RENAME COLUMN component TO description;
  END IF;
END $$;

-- 2. Drop kolom legacy
ALTER TABLE public.master_ahsp
  DROP COLUMN IF EXISTS coefficient,
  DROP COLUMN IF EXISTS unit_price,
  DROP COLUMN IF EXISTS kode_ahsp,
  DROP COLUMN IF EXISTS faktor_efisiensi;

-- 3. Add kolom baru
ALTER TABLE public.master_ahsp
  ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS overhead_pct NUMERIC DEFAULT 10,
  ADD COLUMN IF NOT EXISTS smkk_pct NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS regulation_ref TEXT DEFAULT 'SE DJBK No. 47/SE/Dk/2026',
  ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS is_template BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_normative BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS parent_ahsp_id UUID REFERENCES public.master_ahsp(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS working_owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS regulation_version TEXT DEFAULT 'SE 47/2026',
  ADD COLUMN IF NOT EXISTS is_master BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS project_label TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- 4. Backfill org_id dari project_id
UPDATE public.master_ahsp ma
SET org_id = (SELECT p.org_id FROM public.projects p WHERE p.id = ma.project_id)
WHERE org_id IS NULL AND project_id IS NOT NULL;

-- 5. Set NOT NULL (hanya jika data siap)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.master_ahsp WHERE org_id IS NULL) THEN
    BEGIN
      ALTER TABLE public.master_ahsp ALTER COLUMN org_id SET NOT NULL;
    EXCEPTION WHEN OTHERS THEN
      RAISE NOTICE 'Skip org_id NOT NULL: %', SQLERRM;
    END;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.master_ahsp WHERE unit IS NULL) THEN
    BEGIN
      ALTER TABLE public.master_ahsp ALTER COLUMN unit SET NOT NULL;
    EXCEPTION WHEN OTHERS THEN
      RAISE NOTICE 'Skip unit NOT NULL: %', SQLERRM;
    END;
  END IF;
END $$;

-- 6. project_id nullable (org-wide vs project-specific)
ALTER TABLE public.master_ahsp ALTER COLUMN project_id DROP NOT NULL;

-- 7. Indexes
CREATE INDEX IF NOT EXISTS idx_master_ahsp_org
  ON public.master_ahsp(org_id);
CREATE INDEX IF NOT EXISTS idx_master_ahsp_code
  ON public.master_ahsp(org_id, ahsp_code);
CREATE INDEX IF NOT EXISTS idx_master_ahsp_is_master
  ON public.master_ahsp(org_id, is_master);
CREATE INDEX IF NOT EXISTS idx_master_ahsp_parent
  ON public.master_ahsp(parent_ahsp_id)
  WHERE parent_ahsp_id IS NOT NULL;

-- 8. Trigger updated_at
DROP TRIGGER IF EXISTS trg_master_ahsp_updated_at ON public.master_ahsp;
CREATE TRIGGER trg_master_ahsp_updated_at
  BEFORE UPDATE ON public.master_ahsp
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();