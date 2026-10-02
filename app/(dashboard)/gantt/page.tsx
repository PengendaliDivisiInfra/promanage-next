import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { PageHeader } from '@/components/shared/page-header';
import { GanttChart } from '@/components/gantt/GanttChart';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function GanttPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const adminClient = createAdminClient();

  const { data: profile } = await (adminClient.from('profiles') as any)
    .select('org_id')
    .eq('id', user.id)
    .single();

  if (!profile?.org_id) {
    return (
      <div className="p-6">
        <PageHeader title="Gantt Chart" description="Anda belum memiliki organisasi." />
      </div>
    );
  }

  const { data: project } = await (adminClient.from('projects') as any)
    .select('id, name, start_date')
    .eq('org_id', profile.org_id)
    .limit(1)
    .single();

  if (!project) {
    return (
      <div className="p-6">
        <PageHeader title="Gantt Chart" description="Belum ada proyek aktif." />
      </div>
    );
  }

  const { data: tasks, error } = await (adminClient.from('tasks') as any)
    .select(`
      id, task_code, name, wbs, outline_level,
      duration_days, start_date, finish_date,
      is_critical, is_summary, is_milestone,
      progress_pct, dependencies
    `)
    .eq('project_id', project.id)
    .order('wbs', { ascending: true });

  if (error) {
    return <div className="p-6 text-red-500">Gagal memuat data: {error.message}</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Gantt Chart"
        description={`Visualisasi jadwal proyek: ${project.name}`}
      />

      <GanttChart
        tasks={tasks || []}
        projectStartDate={project.start_date || new Date().toISOString().split('T')[0]}
      />
    </div>
  );
}