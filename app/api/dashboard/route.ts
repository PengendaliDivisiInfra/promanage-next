import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const revalidate = 60;

export async function GET(request: Request) {
  try {
    const admin = createAdminClient();
    
    const { data: projList, error: projErr } = await (admin.from('projects') as any)
      .select('id, name, code, status, start_date')
      .order('created_at', { ascending: false });

    if (projErr) throw projErr;

    const projectIds = (projList || []).map((p: any) => p.id);

    let tasks: any[] = [];
    if (projectIds.length > 0) {
      const { data: tasksData } = await (admin.from('tasks') as any)
        .select('id, project_id, name, progress_pct, cost, actual_cost')
        .in('project_id', projectIds);
      tasks = tasksData || [];
    }

    // --- Hitung agregasi ---
    const totalProjects = projList?.length || 0;
    const totalTasks = tasks.length || 0;
    const totalCost = tasks.reduce((sum, t) => sum + (Number(t.cost) || 0), 0);
    const totalActual = tasks.reduce((sum, t) => sum + (Number(t.actual_cost) || 0), 0);

    // --- MOCK DATA UNTUK MENCEGAH UI CRASH ---
    const health_distribution = { not_started: 0, on_track: 0, behind: 0, critical: 0 };
    const status_distribution = { not_started: 0, in_progress: 0, completed: 0 };

    // Pastikan setiap project punya 'health' dan 'progress' agar map() UI tidak crash
    const safeProjects = (projList || []).map((p: any) => ({
      ...p,
      health: 'not_started',
      status: p.status || 'not_started',
      progress: { not_started: 0, on_track: 0, behind: 0, critical: 0 },
      progress_pct: 0
    }));

    return NextResponse.json({
      projects: safeProjects,
      tasks: tasks || [],
      metrics: {
        totalProjects,
        totalTasks,
        totalCost,
        totalActual,
        spi: 1.0,
        cpi: 1.0,
        health_distribution,
        status_distribution
      },
      // Taruh di root juga agar aman jika UI membacanya dari luar 'metrics'
      health_distribution,
      status_distribution
    });
  } catch (error: any) {
    console.error('API Dashboard Error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
