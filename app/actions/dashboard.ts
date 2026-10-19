'use server';

import { createClient } from '@/lib/supabase/server';

export async function getDashboardMetrics() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };

    // Hanya panggil RPC (Worker tidak lagi melakukan perhitungan manual)
    const { data, error } = await supabase.rpc('get_dashboard_metrics_rpc', { p_user_id: user.id });
    
    if (error) {
      console.error('RPC Error:', error);
      return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };
    }
    return data;
  } catch (error) {
    return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };
  }
}
