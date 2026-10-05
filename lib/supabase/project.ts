import { cookies } from 'next/headers';
import { createClient } from './server';

// Cookie name untuk current project selection
export const CURRENT_PROJECT_COOKIE = 'pm_current_project';

/**
 * Get current project untuk user yang login.
 * Priority: cookie -> fallback first active project.
 * Validasi: project harus milik org user.
 */
export async function getCurrentProject() {
  const supabase: any = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('org_id')
    .eq('id', user.id)
    .single();

  if (!profile?.org_id) return null;

  // 1. Try cookie
  const cookieStore = await cookies();
  const cookieId = cookieStore.get(CURRENT_PROJECT_COOKIE)?.value;

  if (cookieId) {
    const { data: byCookie } = await supabase
      .from('projects')
      .select('*')
      .eq('id', cookieId)
      .eq('org_id', profile.org_id)
      .is('deleted_at', null)
      .maybeSingle();
    if (byCookie) return byCookie;
  }

  // 2. Fallback: first active project
  const { data: fallback, error } = await supabase
    .from('projects')
    .select('*')
    .eq('org_id', profile.org_id)
    .eq('status', 'active')
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('[getCurrentProject]', error.message);
    return null;
  }

  return fallback;
}

/**
 * List semua project dalam org user (active + archived).
 * Dipakai untuk ProjectSwitcher dropdown.
 */
export async function listUserProjects() {
  const supabase: any = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: profile } = await supabase
    .from('profiles')
    .select('org_id')
    .eq('id', user.id)
    .single();

  if (!profile?.org_id) return [];

  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('org_id', profile.org_id)
    .is('deleted_at', null)
    .order('status', { ascending: true })
    .order('created_at', { ascending: false });

  return data || [];
}

/**
 * Helper: verify bahwa projectId milik org user (untuk server actions).
 */
export async function assertProjectBelongsToOrg(projectId: string): Promise<boolean> {
  const supabase: any = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data: profile } = await supabase
    .from('profiles')
    .select('org_id')
    .eq('id', user.id)
    .single();
  if (!profile?.org_id) return false;

  const { data } = await supabase
    .from('projects')
    .select('id')
    .eq('id', projectId)
    .eq('org_id', profile.org_id)
    .maybeSingle();

  return !!data;
}