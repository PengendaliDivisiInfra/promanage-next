import { createClient } from '@/lib/supabase/server';

export interface VisibleProject {
  id: string;
  name: string;
  code: string | null;
  description: string | null;
  status: string | null;
  project_start: string | null;
  project_finish: string | null;
  created_by: string | null;
  created_at: string | null;
}

export async function getVisibleProjects(): Promise<VisibleProject[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single();

  const role = profile?.role || 'member';
  let query = supabase
    .from('projects')
    .select('id, name, code, description, status, project_start, project_finish, created_by, created_at')
    .order('created_at', { ascending: false });

  if (role === 'member') {
    query = query.eq('created_by', user.id);
  }

  query = query.is('archived_at' as any, null).is('deleted_at' as any, null);

  const { data, error } = await query;
  if (error) {
    console.error('[getVisibleProjects]', error.message);
    return [];
  }
  return (data || []) as VisibleProject[];
}

export async function getUserRole(): Promise<'owner' | 'admin' | 'member'> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 'member';

  const { data } = await supabase
    .from('profiles').select('role').eq('id', user.id).single();

  return (data?.role as any) || 'member';
}
