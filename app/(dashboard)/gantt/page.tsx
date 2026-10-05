import { getCurrentProject } from '@/lib/supabase/project';
import { getTasksByProject } from '@/lib/supabase/tasks';
import { PageHeader } from '@/components/shared/page-header';
import { GanttChart } from '@/components/gantt/GanttChart';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function GanttPage() {
  const project = await getCurrentProject();

  if (!project) {
    return (
      <div className="p-6">
        <PageHeader
          title="Gantt Chart"
          description="Belum ada project aktif. Buat project di menu Configuration > Projects."
        />
      </div>
    );
  }

  const tasks = await getTasksByProject(project.id);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Gantt Chart"
        description={`Visualisasi jadwal project: ${project.name}`}
      />

      <GanttChart
        tasks={tasks as any}
        projectId={project.id}
        projectStartDate={
          (project as any).project_start ||
          project.start_date ||
          new Date().toISOString().split('T')[0]
        }
      />
    </div>
  );
}