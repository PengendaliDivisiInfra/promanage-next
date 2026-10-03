-- ProManage v27 — Project Members + Invites
-- Fase 8.a: Multi-user invite flow
-- Applied to production: 2026-10-03

-- ============================================================
-- 0. HELPER: public.user_org_id (kalau belum ada)
-- ============================================================
CREATE OR REPLACE FUNCTION public.user_org_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT org_id FROM public.profiles WHERE id = auth.uid()
$$;

-- ============================================================
-- 1. PROJECT_MEMBERS
-- ============================================================
CREATE TABLE IF NOT EXISTS project_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member', 'viewer')),
  invited_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (project_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_proj_members_project ON project_members(project_id);
CREATE INDEX IF NOT EXISTS idx_proj_members_user ON project_members(user_id);

-- ============================================================
-- 2. PROJECT_INVITES
-- ============================================================
CREATE TABLE IF NOT EXISTS project_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT NOT NULL UNIQUE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  email TEXT,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member', 'viewer')),
  created_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  used_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_invites_token ON project_invites(token);
CREATE INDEX IF NOT EXISTS idx_invites_project ON project_invites(project_id);
CREATE INDEX IF NOT EXISTS idx_invites_active ON project_invites(expires_at)
  WHERE used_at IS NULL AND revoked_at IS NULL;

-- ============================================================
-- 3. HELPER: user_project_role
-- ============================================================
CREATE OR REPLACE FUNCTION public.user_project_role(p_project_id UUID)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.project_members
  WHERE project_id = p_project_id AND user_id = auth.uid()
  LIMIT 1;
$$;

-- ============================================================
-- 4. RLS
-- ============================================================
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_invites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users see project members in own org" ON project_members;
CREATE POLICY "Users see project members in own org" ON project_members
  FOR SELECT USING (
    project_id IN (
      SELECT id FROM public.projects WHERE org_id = public.user_org_id()
    )
  );

DROP POLICY IF EXISTS "Project owners manage members" ON project_members;
CREATE POLICY "Project owners manage members" ON project_members
  FOR ALL USING (
    project_id IN (
      SELECT id FROM public.projects WHERE org_id = public.user_org_id()
    )
    AND public.user_project_role(project_id) = 'owner'
  );

DROP POLICY IF EXISTS "Project owners manage invites" ON project_invites;
CREATE POLICY "Project owners manage invites" ON project_invites
  FOR ALL USING (
    project_id IN (
      SELECT id FROM public.projects WHERE org_id = public.user_org_id()
    )
    AND public.user_project_role(project_id) = 'owner'
  );

DROP POLICY IF EXISTS "Authenticated can read invites" ON project_invites;
CREATE POLICY "Authenticated can read invites" ON project_invites
  FOR SELECT TO authenticated USING (true);

-- ============================================================
-- 5. TRIGGER: auto-insert creator as owner
-- ============================================================
CREATE OR REPLACE FUNCTION public.add_project_creator_as_owner()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.created_by IS NOT NULL THEN
    INSERT INTO public.project_members (project_id, user_id, role, invited_by)
    VALUES (NEW.id, NEW.created_by, 'owner', NEW.created_by)
    ON CONFLICT (project_id, user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_project_creator_owner ON projects;
CREATE TRIGGER trg_project_creator_owner
  AFTER INSERT ON projects
  FOR EACH ROW EXECUTE FUNCTION public.add_project_creator_as_owner();

-- ============================================================
-- 6. BACKFILL existing projects → owner
-- ============================================================
INSERT INTO public.project_members (project_id, user_id, role, invited_by)
SELECT id, created_by, 'owner', created_by
FROM public.projects
WHERE created_by IS NOT NULL
ON CONFLICT (project_id, user_id) DO NOTHING;
