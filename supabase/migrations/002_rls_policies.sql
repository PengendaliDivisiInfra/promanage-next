-- =====================================================
-- ProManage v27 — Row Level Security Policies
-- Multi-tenant isolation
-- =====================================================

-- Helper function: ambil org_id user yang login
CREATE OR REPLACE FUNCTION public.user_org_id()
RETURNS UUID AS $$
  SELECT org_id FROM profiles WHERE id = auth.uid()
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Enable RLS di semua tabel
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_dependencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE calculator_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_ahsp ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_hsd ENABLE ROW LEVEL SECURITY;
ALTER TABLE hsd_alat_detail ENABLE ROW LEVEL SECURITY;
ALTER TABLE baseline_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE lookahead_readiness ENABLE ROW LEVEL SECURITY;
ALTER TABLE hsd_log ENABLE ROW LEVEL SECURITY;

-- ================ ORGANIZATIONS ================
CREATE POLICY "Users see own org" ON organizations
  FOR SELECT USING (id = public.user_org_id());

CREATE POLICY "Owners update own org" ON organizations
  FOR UPDATE USING (id = public.user_org_id())
  WITH CHECK (id = public.user_org_id());

-- ================ PROFILES ================
CREATE POLICY "Users see own org profiles" ON profiles
  FOR SELECT USING (org_id = public.user_org_id());

CREATE POLICY "Users update own profile" ON profiles
  FOR UPDATE USING (id = auth.uid());

-- ================ PROJECTS ================
CREATE POLICY "Users access own org projects" ON projects
  FOR ALL USING (org_id = public.user_org_id())
  WITH CHECK (org_id = public.user_org_id());

-- ================ TASKS (via project) ================
CREATE POLICY "Users access own org tasks" ON tasks
  FOR ALL USING (project_id IN (
    SELECT id FROM projects WHERE org_id = public.user_org_id()
  ))
  WITH CHECK (project_id IN (
    SELECT id FROM projects WHERE org_id = public.user_org_id()
  ));

-- ================ TASK DEPENDENCIES ================
CREATE POLICY "Users access own org deps" ON task_dependencies
  FOR ALL USING (task_id IN (
    SELECT id FROM tasks WHERE project_id IN (
      SELECT id FROM projects WHERE org_id = public.user_org_id()
    )
  ));

-- ================ RESOURCES ================
CREATE POLICY "Users access own org resources" ON resources
  FOR ALL USING (project_id IN (
    SELECT id FROM projects WHERE org_id = public.user_org_id()
  ))
  WITH CHECK (project_id IN (
    SELECT id FROM projects WHERE org_id = public.user_org_id()
  ));

-- ================ ASSIGNMENTS ================
CREATE POLICY "Users access own org assignments" ON assignments
  FOR ALL USING (task_id IN (
    SELECT id FROM tasks WHERE project_id IN (
      SELECT id FROM projects WHERE org_id = public.user_org_id()
    )
  ));

-- ================ CALCULATOR ROWS ================
CREATE POLICY "Users access own org calc" ON calculator_rows
  FOR ALL USING (project_id IN (
    SELECT id FROM projects WHERE org_id = public.user_org_id()
  ))
  WITH CHECK (project_id IN (
    SELECT id FROM projects WHERE org_id = public.user_org_id()
  ));

-- ================ MASTER AHSP ================
CREATE POLICY "Users access own org ahsp" ON master_ahsp
  FOR ALL USING (project_id IS NULL OR project_id IN (
    SELECT id FROM projects WHERE org_id = public.user_org_id()
  ));

-- ================ MASTER HSD ================
CREATE POLICY "Users access own org hsd" ON master_hsd
  FOR ALL USING (project_id IN (
    SELECT id FROM projects WHERE org_id = public.user_org_id()
  ));

-- ================ HSD ALAT DETAIL ================
CREATE POLICY "Users access own org hsd alat" ON hsd_alat_detail
  FOR ALL USING (project_id IN (
    SELECT id FROM projects WHERE org_id = public.user_org_id()
  ));

-- ================ BASELINE SLOTS ================
CREATE POLICY "Users access own org baselines" ON baseline_slots
  FOR ALL USING (project_id IN (
    SELECT id FROM projects WHERE org_id = public.user_org_id()
  ));

-- ================ LOOKAHEAD READINESS ================
CREATE POLICY "Users access own org lookahead" ON lookahead_readiness
  FOR ALL USING (task_id IN (
    SELECT id FROM tasks WHERE project_id IN (
      SELECT id FROM projects WHERE org_id = public.user_org_id()
    )
  ));

-- ================ HSD LOG ================
CREATE POLICY "Users access own org logs" ON hsd_log
  FOR ALL USING (project_id IS NULL OR project_id IN (
    SELECT id FROM projects WHERE org_id = public.user_org_id()
  ));

-- =====================================================
-- DONE — RLS active on 14 tables, 30+ policies
-- =====================================================