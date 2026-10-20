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

    // --- Hitung agregasi untuk UI ---
    const totalProjects = projList?.length || 0;
    const totalTasks = tasks.length || 0;
    const totalCost = tasks.reduce((sum, t) => sum + (Number(t.cost) || 0), 0);
    const totalActual = tasks.reduce((sum, t) => sum + (Number(t.actual_cost) || 0), 0);

    // Sediakan struktur data yang diharapkan UI (mencegah error 'reading not_started')
    const health_distribution = {
      not_started: 0,
      on_track: 0,
      behind: 0,
      critical: 0
    };

    const status_distribution = {
      not_started: 0,
      in_progress: 0,
      completed: 0
    };

    // Hitung distribusi sederhana sebagai contoh
    tasks.forEach((t: any) => {
      if (!t.progress_pct || t.progress_pct === 0) health_distribution.not_started++;
      else if (t.progress_pct >= 100) health_distribution.on_track++;
      else health_distribution.on_track++; // Fallback sementara
    });

    return NextResponse.json({
      projects: projList || [],
      tasks: tasks || [],
      metrics: {
        totalProjects,
        totalTasks,
        totalCost,
        totalActual,
        health_distribution,
        status_distribution,
        // Mock data untuk mencegah crash jika UI mengharapkan ini
        spi: 1.0,
        cpi: 1.0,
        evm_trend: []
      }
    });
  } catch (error: any) {
    console.error('API Dashboard Error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
