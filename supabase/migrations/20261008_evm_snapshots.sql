-- ============================================================
-- Migration: evm_snapshots
-- Purpose: Simpan snapshot EVM bulanan untuk tren historis
-- Run in Supabase Studio > SQL Editor
-- ============================================================

CREATE TABLE IF NOT EXISTS public.evm_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  month_key TEXT NOT NULL, -- format: YYYY-MM
  ev NUMERIC NOT NULL DEFAULT 0,
  pv NUMERIC NOT NULL DEFAULT 0,
  ac NUMERIC NOT NULL DEFAULT 0,
  spi NUMERIC NOT NULL DEFAULT 1,
  cpi NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT evm_snapshots_project_month_unique UNIQUE (project_id, month_key)
);

CREATE INDEX IF NOT EXISTS evm_snapshots_project_month_idx
  ON public.evm_snapshots (project_id, month_key DESC);

ALTER TABLE public.evm_snapshots ENABLE ROW LEVEL SECURITY;

-- Policy: read untuk member proyek atau org yang sama
DROP POLICY IF EXISTS evm_snapshots_read ON public.evm_snapshots;
CREATE POLICY evm_snapshots_read ON public.evm_snapshots
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = evm_snapshots.project_id
        AND (
          p.org_id IN (SELECT org_id FROM public.profiles WHERE id = auth.uid())
          OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = p.id AND pm.user_id = auth.uid()
          )
        )
    )
  );

-- Insert/update hanya via service role (bypass RLS).
-- Tidak ada policy write untuk user biasa.

COMMENT ON TABLE public.evm_snapshots IS
  'Monthly EVM snapshot. Upserted by server action recordEvmSnapshot().';