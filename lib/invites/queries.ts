import { createClient } from '@/lib/supabase/server';

export interface ProjectMember {
  id: string;
  user_id: string;
  role: string;
  joined_at: string;
  profile: { id: string; full_name: string | null; email: string; avatar_url: string | null } | null;
}

export interface ProjectInvite {
  id: string;
  token: string;
  email: string | null;
  role: string;
  expires_at: string;
  used_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

export async function getProjectMembers(projectId: string): Promise<ProjectMember[]> {
  const supabase = (await createClient()) as any;
  const { data, error } = await supabase
    .from('project_members')
    .select('id, user_id, role, joined_at, profile:profiles(id, full_name, email, avatar_url)')
    .eq('project_id', projectId)
    .order('joined_at', { ascending: true });

  if (error) {
    console.error('[getProjectMembers]', error.message);
    return [];
  }
  return (data || []) as ProjectMember[];
}

export async function getProjectInvites(projectId: string): Promise<ProjectInvite[]> {
  const supabase = (await createClient()) as any;
  const { data, error } = await supabase
    .from('project_invites')
    .select('id, token, email, role, expires_at, used_at, revoked_at, created_at')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[getProjectInvites]', error.message);
    return [];
  }
  return (data || []) as ProjectInvite[];
}

export async function getInviteByToken(token: string) {
  const supabase = (await createClient()) as any;
  const { data, error } = await supabase
    .from('project_invites')
    .select('id, token, email, role, expires_at, used_at, revoked_at, created_by, project:projects(id, name, code, description, org_id)')
    .eq('token', token)
    .maybeSingle();

  if (error) return null;
  return data;
}
