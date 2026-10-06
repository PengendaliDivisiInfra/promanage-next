'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function getDashboardMetrics() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };

    const adminClient = createAdminClient();
    const { data: profile } = await (adminClient.from('profiles') as any).select('org_id, is_super_admin').eq('id', user.id).single();
    const isSuperAdmin = !!(profile as any)?.is_super_admin;
    if (!isSuperAdmin && !profile?.org_id) return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };

    let projQ = adminClient.from('projects').select('id');
    if (!isSuperAdmin) projQ = projQ.eq('org_id', profile.org_id);
    const { data: projects } = await projQ;
    const projectIds = projects?.map((p: any) => p.id) || [];

    if (projectIds.length === 0) return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };

    const { data: tasks } = await (adminClient.from('tasks') as any).select('cost, is_critical').in('project_id', projectIds);

    const totalTasks = tasks?.length || 0;
    const criticalTasks = tasks?.filter((t: any) => t.is_critical).length || 0;
    const totalCost = tasks?.reduce((sum: number, t: any) => sum + (t.cost || 0), 0) || 0;

    return {
      totalProjects: projects?.length || 0,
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

// ============================================================
// Session 27 — Dashboard Project Stats (progress + deadline + members)
// ============================================================
export interface ProjectDashboardStats {
  progress_pct: number;
  task_count: number;
  deadline: string | null;
  members: string[];  // initials
  total_rab: number;
  total_rap: number;
  total_lap: number;
}

export async function getProjectsDashboardStats(
  projectIds: string[]
): Promise<Record<string, ProjectDashboardStats>> {
  try {
    if (!projectIds || projectIds.length === 0) return {};

    const adminClient = createAdminClient();

    const { data: tasks } = await (adminClient.from('tasks') as any)
      .select('project_id, progress_pct, cost, rap_override, actual_cost')
      .in('project_id', projectIds);

    const { data: projs } = await (adminClient.from('projects') as any)
      .select('id, project_finish')
      .in('id', projectIds);

    const { data: members } = await (adminClient.from('project_members') as any)
      .select('project_id, user_id, profiles:user_id(full_name, email)')
      .in('project_id', projectIds);

    const taskMap: Record<string, { sum: number; count: number; rab: number; rap: number; lap: number }> = {};
    (tasks || []).forEach((t: any) => {
      const pid = t.project_id;
      if (!taskMap[pid]) taskMap[pid] = { sum: 0, count: 0, rab: 0, rap: 0, lap: 0 };
      taskMap[pid].sum += Number(t.progress_pct || 0);
      taskMap[pid].count += 1;
      taskMap[pid].rab += Number(t.cost || 0);
      taskMap[pid].rap += Number(t.rap_override || t.cost || 0);
      taskMap[pid].lap += Number(t.actual_cost || 0);
    });

    const deadlineMap: Record<string, string | null> = {};
    (projs || []).forEach((p: any) => {
      deadlineMap[p.id] = p.project_finish || null;
    });

    const memberMap: Record<string, string[]> = {};
    (members || []).forEach((m: any) => {
      const pid = m.project_id;
      const prof = m.profiles;
      const name = prof?.full_name || prof?.email || '?';
      const parts = String(name).trim().split(/\s+/);
      const initials = parts.length >= 2
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : name.slice(0, 2).toUpperCase();
      if (!memberMap[pid]) memberMap[pid] = [];
      if (memberMap[pid].length < 5) memberMap[pid].push(initials);
    });

    const result: Record<string, ProjectDashboardStats> = {};
    projectIds.forEach((pid) => {
      const t = taskMap[pid] || { sum: 0, count: 0, rab: 0, rap: 0, lap: 0 };
      result[pid] = {
        progress_pct: t.count > 0 ? Math.round(t.sum / t.count) : 0,
        task_count: t.count,
        deadline: deadlineMap[pid] || null,
        members: memberMap[pid] || [],
        total_rab: t.rab,
        total_rap: t.rap,
        total_lap: t.lap,
      };
    });

    return result;
  } catch (err) {
    console.error('[getProjectsDashboardStats]', err);
    return {};
  }
}