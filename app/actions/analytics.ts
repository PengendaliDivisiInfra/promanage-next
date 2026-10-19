'use server';

import { createClient } from '@/lib/supabase/server';

export async function getSCurveData(projectId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { labels: [], pv: [], ev: [], ac: [] };

  // Panggil RPC
  const { data, error } = await supabase.rpc('get_scurve_data_rpc', { p_project_id: projectId });
  
  if (error || !data) {
    return { labels: [], pv: [], ev: [], ac: [] };
  }
  return data;
}
