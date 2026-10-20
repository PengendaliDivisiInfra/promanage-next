import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const revalidate = 60;

export async function GET(request: Request) {
  try {
    const admin = createAdminClient();
    
    const { data: projList } = await (admin.from('projects') as any)
      .select('id, name, code, status, start_date')
      .order('created_at', { ascending: false });

    const projectIds = (projList || []).map((p: any) => p.id);
    let tasks: any[] = [];
    if (projectIds.length > 0) {
      const { data: tasksData } = await (admin.from('tasks') as any)
        .select('id, project_id, name, progress_pct, cost, actual_cost')
        .in('project_id', projectIds);
      tasks = tasksData || [];
    }

    const totalProjects = projList?.length || 0;
    const totalTasks = tasks.length || 0;
    const totalCost = tasks.reduce((sum, t) => sum + (Number(t.cost) || 0), 0);
    const totalActual = tasks.reduce((sum, t) => sum + (Number(t.actual_cost) || 0), 0);

    const zero_dist = { not_started: 0, on_track: 0, behind: 0, critical: 0 };

    // Berikan semua array kosong untuk mencegah error .forEach / .map pada undefined
    return NextResponse.json({
      user: { email: 'Admin', id: '1' },
      role: 'super_admin',
      metrics: {
        totalProjects,
        totalTasks,
        criticalTasks: 0,
        totalCost,
      },
      health: zero_dist,
      stats: { 
        projects: [], tasks: [], health: [], status: [], priority: [], 
        task_status: [], project_health: [], health_distribution: [] 
      },
      totalRab: totalCost,
      totalRap: totalCost,
      totalLap: totalActual,
      topTasks: [],
      activity: [],
      evmTrend: { labels: [], datasets: [] },
      projects: projList || [],
      health_distribution: zero_dist,
      status_distribution: zero_dist,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
