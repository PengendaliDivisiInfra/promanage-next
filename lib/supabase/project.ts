import { createClient } from './server';

/**
 * Get current project untuk org user yang login.
 * Ambil project pertama (nanti bisa multi-project selection).
 */
export async function getCurrentProject() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  // Get user org_id
  const { data: profile } = await supabase
    .from('profiles')
    .select('org_id')
    .eq('id', user.id)
    .single();

  if (!profile?.org_id) return null;

  // Get first project in org
  const { data: project, error } = await supabase
    .from('projects')
    .select('*')
    .eq('org_id', profile.org_id)
    .eq('status', 'active')
    .order('created_at', { ascending: true })
    .limit(1)
    .single();

  if (error) {
    console.error('[getCurrentProject]', error.message);
    return null;
  }

  return project;
}