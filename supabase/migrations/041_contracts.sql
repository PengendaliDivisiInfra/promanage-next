-- Migration 041: Contract & Adendum Tracker
-- Session 40Y — Applied 2026-10-17
--
-- Reconstructed from production DDL (Session 40AC cleanup)

CREATE TABLE IF NOT EXISTS public.contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  nomor_kontrak text NOT NULL,
  jenis text NOT NULL DEFAULT 'lump_sum'
    CHECK (jenis IN ('lump_sum','unit_price','turnkey','design_build','lainnya')),
  nilai_awal numeric(18,2) NOT NULL DEFAULT 0,
  tanggal_spk date,
  url_dokumen text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contract_adendums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  nomor_adendum text NOT NULL,
  nilai_delta numeric(18,2) NOT NULL DEFAULT 0,
  tanggal date,
  alasan text,
  url_dokumen text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contracts_project ON contracts(project_id);
CREATE INDEX IF NOT EXISTS idx_adendums_contract ON contract_adendums(contract_id);

ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_adendums ENABLE ROW LEVEL SECURITY;

-- RLS Contracts (4 policies)
DROP POLICY IF EXISTS contracts_select ON contracts;
DROP POLICY IF EXISTS contracts_insert ON contracts;
DROP POLICY IF EXISTS contracts_update ON contracts;
DROP POLICY IF EXISTS contracts_delete ON contracts;

CREATE POLICY contracts_select ON contracts FOR SELECT
  USING (EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = contracts.project_id AND pm.user_id = auth.uid()) OR is_super_admin());
CREATE POLICY contracts_insert ON contracts FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = contracts.project_id AND pm.user_id = auth.uid()) OR is_super_admin());
CREATE POLICY contracts_update ON contracts FOR UPDATE
  USING (EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = contracts.project_id AND pm.user_id = auth.uid()) OR is_super_admin());
CREATE POLICY contracts_delete ON contracts FOR DELETE
  USING (EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = contracts.project_id AND pm.user_id = auth.uid()) OR is_super_admin());

-- RLS Adendums (4 policies)
DROP POLICY IF EXISTS adendums_select ON contract_adendums;
DROP POLICY IF EXISTS adendums_insert ON contract_adendums;
DROP POLICY IF EXISTS adendums_update ON contract_adendums;
DROP POLICY IF EXISTS adendums_delete ON contract_adendums;

CREATE POLICY adendums_select ON contract_adendums FOR SELECT
  USING (EXISTS (SELECT 1 FROM contracts c JOIN project_members pm ON pm.project_id = c.project_id WHERE c.id = contract_adendums.contract_id AND pm.user_id = auth.uid()) OR is_super_admin());
CREATE POLICY adendums_insert ON contract_adendums FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM contracts c JOIN project_members pm ON pm.project_id = c.project_id WHERE c.id = contract_adendums.contract_id AND pm.user_id = auth.uid()) OR is_super_admin());
CREATE POLICY adendums_update ON contract_adendums FOR UPDATE
  USING (EXISTS (SELECT 1 FROM contracts c JOIN project_members pm ON pm.project_id = c.project_id WHERE c.id = contract_adendums.contract_id AND pm.user_id = auth.uid()) OR is_super_admin());
CREATE POLICY adendums_delete ON contract_adendums FOR DELETE
  USING (EXISTS (SELECT 1 FROM contracts c JOIN project_members pm ON pm.project_id = c.project_id WHERE c.id = contract_adendums.contract_id AND pm.user_id = auth.uid()) OR is_super_admin());

-- Updated_at Trigger
CREATE OR REPLACE FUNCTION trg_contracts_set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_contracts_updated_at ON contracts;
CREATE TRIGGER set_contracts_updated_at
  BEFORE UPDATE ON contracts
  FOR EACH ROW EXECUTE FUNCTION trg_contracts_set_updated_at();