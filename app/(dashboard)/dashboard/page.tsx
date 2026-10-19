import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { redirect } from 'next/navigation';
import { getCurrentProject } from '@/lib/supabase/project';
import { DashboardClient } from '@/components/dashboard/DashboardClient';

export const revalidate = 60;

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const admin = createAdminClient();
  const { data: profile } = await (admin.from('profiles') as any)
    .select('org_id, role').eq('id', user.id).single();

  if (!profile?.org_id) redirect('/onboarding');

  const currentProject = await getCurrentProject();
  const currentProjectId = currentProject?.id || null;

  // Query seluruh data task untuk kalkulasi agregat dinamis
  let query = (admin.from('tasks') as any)
    .select('id, wbs_code, name, progress, cost_rab, cost_rap, cost_actual, start_date, finish_date, act_start, act_finish, priority, project_id, updated_at')
    .order('created_at', { ascending: false });

  if (currentProjectId) {
    query = query.eq('project_id', currentProjectId);
  }

  const { data: tasksData } = await query;
  const tasks = tasksData || [];

  // 1. Kalkulasi Kesehatan Proyek
  let onTrack = 0, behind = 0, critical = 0, notStarted = 0;
  tasks.forEach((t: any) => {
    const prog = Number(t.progress) || 0;
    if (prog === 0) {
      notStarted++;
    } else if (prog >= 80) {
      onTrack++;
    } else if (prog >= 40) {
      behind++;
    } else {
      critical++;
    }
  });

  // 2. Kalkulasi Totals Anggaran (RAB, RAP, Actual)
  const totalRab = tasks.reduce((acc: number, t: any) => acc + (Number(t.cost_rab) || 0), 0);
  const totalRap = tasks.reduce((acc: number, t: any) => acc + (Number(t.cost_rap) || 0), 0);
  const totalActual = tasks.reduce((acc: number, t: any) => acc + (Number(t.cost_actual) || 0), 0);

  // 3. Timeline Proyek (8 Task Teratas)
  const timelineTasks = tasks
    .filter((t: any) => t.start_date || t.finish_date)
    .slice(0, 8);

  // 4. Aktivitas Terbaru
  const recentActivities = tasks.slice(0, 5).map((t: any) => ({
    id: t.id,
    task_name: t.name,
    progress: t.progress || 0,
    updated_at: t.updated_at
  }));

  const metrics = {
    totalProjects: currentProjectId ? 1 : 5,
    totalTasks: tasks.length,
    criticalTasks: critical,
    totalCost: totalRab,
    health: { onTrack, behind, critical, notStarted },
    budget: { totalRab, totalRap, totalActual },
    timelineTasks,
    recentActivities
  };

  return <DashboardClient user={user} metrics={metrics} currentProject={currentProject} />;
}
