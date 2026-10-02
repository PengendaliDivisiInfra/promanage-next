'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function getDashboardMetrics() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };

    const adminClient = createAdminClient();
    const { data: profile } = await (adminClient.from('profiles') as any).select('org_id').eq('id', user.id).single();
    if (!profile?.org_id) return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };

    const { data: projects } = await (adminClient.from('projects') as any).select('id').eq('org_id', profile.org_id);
    const projectIds = projects?.map((p: any) => p.id) || [];

    if (projectIds.length === 0) return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };

    const { data: tasks } = await (adminClient.from('tasks') as any).select('cost, is_critical').in('project_id', projectIds);

    const totalTasks = tasks?.length || 0;
    const criticalTasks = tasks?.filter((t: any) => t.is_critical).length || 0;
    const totalCost = tasks?.reduce((sum: number, t: any) => sum + (t.cost || 0), 0) || 0;

    return {
      totalProjects: projects.length,
      totalTasks,
      criticalTasks,
      totalCost,
    };
  } catch (error: any) {
    // Tampilkan pesan error asli agar bisa dibaca di Cloudflare Logs
    console.error("Gagal mengambil metrik dashboard:", error.message || error);
    return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };
  }
}