-- =====================================================
-- ProManage v27 — Initial Schema
-- Created: 2026-10-02
-- Description: Multi-tenant project management schema
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- 1. MULTI-TENANCY FOUNDATION
-- =====================================================

CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'enterprise')),
  trial_ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_profiles_org ON profiles(org_id);

-- =====================================================
-- 2. PROJECTS
-- =====================================================

CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT,
  description TEXT,
  project_start DATE,
  project_finish DATE,
  status_date DATE,
  work_days TEXT DEFAULT '1,2,3,4,5',
  hours_per_day NUMERIC DEFAULT 8,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES profiles(id)
);

CREATE INDEX idx_projects_org ON projects(org_id);

-- =====================================================
-- 3. TASKS (CPM Core)
-- =====================================================

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  parent_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  task_code TEXT NOT NULL,
  wbs TEXT,
  outline_level INTEGER DEFAULT 1,
  name TEXT NOT NULL,
  duration_days NUMERIC DEFAULT 1,
  start_date DATE,
  finish_date DATE,
  manual_start DATE,
  manual_finish DATE,
  schedule_mode TEXT DEFAULT 'auto' CHECK (schedule_mode IN ('auto', 'manual')),
  constraint_type TEXT DEFAULT 'ASAP' CHECK (constraint_type IN ('ASAP', 'SNET', 'MSO', 'FNET', 'FNLT', 'MFO')),
  constraint_date DATE,
  progress_pct NUMERIC DEFAULT 0 CHECK (progress_pct >= 0 AND progress_pct <= 100),
  physical_progress_pct NUMERIC DEFAULT 0 CHECK (physical_progress_pct >= 0 AND physical_progress_pct <= 100),
  is_summary BOOLEAN DEFAULT false,
  is_milestone BOOLEAN DEFAULT false,
  is_critical BOOLEAN DEFAULT false,
  slack_days NUMERIC DEFAULT 0,
  es_days NUMERIC,
  ef_days NUMERIC,
  ls_days NUMERIC,
  lf_days NUMERIC,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('urgent', 'high', 'medium', 'low', 'none')),
  tags TEXT[],
  assignee TEXT,
  notes TEXT,
  wbs_description TEXT,
  cost NUMERIC DEFAULT 0,
  actual_cost NUMERIC DEFAULT 0,
  baseline_start DATE,
  baseline_finish DATE,
  baseline_cost NUMERIC DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  deadline DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (project_id, task_code)
);

CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_parent ON tasks(parent_task_id);
CREATE INDEX idx_tasks_active ON tasks(project_id, is_active);

CREATE TABLE task_dependencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  predecessor_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'FS' CHECK (type IN ('FS', 'SS', 'FF', 'SF')),
  lag_days NUMERIC DEFAULT 0,
  UNIQUE (task_id, predecessor_id),
  CHECK (task_id != predecessor_id)
);

CREATE INDEX idx_deps_task ON task_dependencies(task_id);
CREATE INDEX idx_deps_pred ON task_dependencies(predecessor_id);

-- =====================================================
-- 4. RESOURCES & ASSIGNMENTS
-- =====================================================

CREATE TABLE resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  resource_code TEXT,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'Work' CHECK (type IN ('Work', 'Material', 'Cost')),
  unit TEXT,
  initials TEXT,
  group_name TEXT,
  max_units NUMERIC DEFAULT 100,
  std_rate NUMERIC DEFAULT 0,
  ovt_rate NUMERIC DEFAULT 0,
  cost_per_use NUMERIC DEFAULT 0,
  accrue_at TEXT DEFAULT 'Prorated' CHECK (accrue_at IN ('Start', 'End', 'Prorated')),
  base_calendar TEXT DEFAULT 'Standard',
  material TEXT,
  code TEXT,
  is_ahsp_generated BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_resources_project ON resources(project_id);

CREATE TABLE assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  units NUMERIC DEFAULT 1,
  work_hours NUMERIC DEFAULT 0,
  effort_driven BOOLEAN DEFAULT true,
  over_allocated BOOLEAN DEFAULT false,
  notes TEXT,
  UNIQUE (task_id, resource_id)
);

CREATE INDEX idx_assign_task ON assignments(task_id);
CREATE INDEX idx_assign_resource ON assignments(resource_id);

-- =====================================================
-- 5. AHSP & CALCULATOR (SE DJBK 68/2024)
-- =====================================================

CREATE TABLE calculator_rows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  calc_code TEXT NOT NULL,
  wbs TEXT,
  item_name TEXT NOT NULL,
  volume NUMERIC DEFAULT 0,
  unit TEXT,
  owner_rate NUMERIC DEFAULT 0,
  subcon_type TEXT,
  subcon_rate NUMERIC DEFAULT 0,
  -- AHSP component results
  hsp_bahan NUMERIC DEFAULT 0,
  hsp_upah NUMERIC DEFAULT 0,
  hsp_alat NUMERIC DEFAULT 0,
  hsp_total NUMERIC DEFAULT 0,
  rab_ahsp NUMERIC DEFAULT 0,
  -- SE DJBK compliance
  kode_ahsp TEXT,
  volume_sda INTEGER DEFAULT 1 CHECK (volume_sda BETWEEN 1 AND 10),
  biaya_umum_pct NUMERIC DEFAULT 10 CHECK (biaya_umum_pct >= 0 AND biaya_umum_pct <= 15),
  overhead_total NUMERIC DEFAULT 0,
  hsp_final NUMERIC DEFAULT 0,
  rab_final NUMERIC DEFAULT 0,
  -- Actual cost
  actual_bahan NUMERIC DEFAULT 0,
  actual_upah NUMERIC DEFAULT 0,
  actual_alat NUMERIC DEFAULT 0,
  actual_total NUMERIC DEFAULT 0,
  -- Deviation
  deviation NUMERIC DEFAULT 0,
  deviation_pct NUMERIC DEFAULT 0,
  cost_status TEXT,
  -- Scheduling
  duration_days NUMERIC DEFAULT 1,
  daily_target NUMERIC DEFAULT 0,
  start_date DATE,
  finish_date DATE,
  predecessor TEXT,
  -- Import tracking
  task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
  is_imported BOOLEAN DEFAULT false,
  physical_progress_pct NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE master_ahsp (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  wbs TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Bahan', 'Upah', 'Alat')),
  component TEXT NOT NULL,
  unit TEXT,
  coefficient NUMERIC DEFAULT 0,
  unit_price NUMERIC DEFAULT 0,
  kode_ahsp TEXT,
  faktor_efisiensi NUMERIC DEFAULT 1.0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_ahsp_wbs ON master_ahsp(wbs);

CREATE TABLE master_hsd (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  hsd_code TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Bahan', 'Upah', 'Alat')),
  component TEXT NOT NULL,
  unit TEXT,
  harga_ahsp NUMERIC DEFAULT 0,
  harga_aktual NUMERIC DEFAULT 0,
  deviation NUMERIC DEFAULT 0,
  deviation_pct NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'STABIL' CHECK (status IN ('NAIK', 'TURUN', 'STABIL')),
  usage_count INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID REFERENCES profiles(id)
);

CREATE TABLE hsd_alat_detail (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  component TEXT NOT NULL,
  harga_pokok NUMERIC DEFAULT 0,
  nilai_sisa_pct NUMERIC DEFAULT 10,
  umur_ekonomis INTEGER DEFAULT 5,
  jam_per_tahun INTEGER DEFAULT 2000,
  faktor_angsuran NUMERIC DEFAULT 0,
  asuransi_pct NUMERIC DEFAULT 0.5,
  pajak_pct NUMERIC DEFAULT 0,
  biaya_bbm NUMERIC DEFAULT 0,
  biaya_oli NUMERIC DEFAULT 0,
  biaya_maintenance NUMERIC DEFAULT 0,
  upah_operator NUMERIC DEFAULT 0,
  upah_pembantu NUMERIC DEFAULT 0,
  faktor_efisiensi NUMERIC DEFAULT 0.83,
  biaya_pasti NUMERIC DEFAULT 0,
  biaya_operasi NUMERIC DEFAULT 0,
  hsd_akhir NUMERIC DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- 6. BASELINE & TRACKING
-- =====================================================

CREATE TABLE baseline_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  slot INTEGER NOT NULL CHECK (slot BETWEEN 0 AND 10),
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT false,
  snapshot_data JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES profiles(id),
  UNIQUE (project_id, slot)
);

CREATE TABLE lookahead_readiness (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE UNIQUE,
  material_ready BOOLEAN DEFAULT false,
  alat_ready BOOLEAN DEFAULT false,
  tenaga_ready BOOLEAN DEFAULT false,
  volume NUMERIC DEFAULT 0,
  notes TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE hsd_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  task_id UUID,
  calc_id UUID,
  details JSONB,
  user_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_log_project_time ON hsd_log(project_id, created_at DESC);

-- =====================================================
-- 7. AUTO UPDATE TIMESTAMP TRIGGER
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_resources_updated_at BEFORE UPDATE ON resources
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_calculator_rows_updated_at BEFORE UPDATE ON calculator_rows
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- DONE — 15 tables created
-- =====================================================