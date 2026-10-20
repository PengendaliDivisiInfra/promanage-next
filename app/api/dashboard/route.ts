import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const revalidate = 60;

export async function GET(request: Request) {
  try {
    const admin = createAdminClient();
    
    // Hapus progress_pct dari projects
    const { data: projList, error: projErr } = await (admin.from('projects') as any)
      .select('id, name, code, status, start_date')
      .order('created_at', { ascending: false });

    if (projErr) throw projErr;

    const projectIds = (projList || []).map((p: any) => p.id);

    let tasks: any[] = [];
    if (projectIds.length > 0) {
      // Hapus rab_total jika tidak ada, gunakan cost sebagai fallback
      const { data: tasksData } = await (admin.from('tasks') as any)
        .select('id, project_id, name, progress_pct, cost, actual_cost')
        .in('project_id', projectIds);
      tasks = tasksData || [];
    }

    // Hitung agregasi dasar
    const totalProjects = projList?.length || 0;
    const totalTasks = tasks.length || 0;
    const totalCost = tasks.reduce((sum, t) => sum + (Number(t.cost) || 0), 0);
    const totalActual = tasks.reduce((sum, t) => sum + (Number(t.actual_cost) || 0), 0);

    return NextResponse.json({
      projects: projList,
      tasks,
      metrics: {
        totalProjects,
        totalTasks,
        totalCost,
        totalActual
      }
    });
  } catch (error: any) {
    console.error('API Dashboard Error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
