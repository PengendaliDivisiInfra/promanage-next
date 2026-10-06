import { getCurrentProject } from '@/lib/supabase/project';
import { getTasksByProject } from '@/lib/supabase/tasks';
import { buildSchedule } from '@/lib/scurve/build-schedule';
import { PageHeader } from '@/components/shared/page-header';
import { TimeScheduleClient } from '@/components/schedule/TimeScheduleClient';

export const dynamic = 'force-dynamic';

export default async function TimeSchedulePage() {
  const project = await getCurrentProject();

  if (!project) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <PageHeader
          title="Time Schedule"
          description="Belum ada project aktif. Buat project di menu Configuration > Projects."
        />
      </div>
    );
  }

  const tasks = await getTasksByProject(project.id);
  const scheduleData = buildSchedule(tasks as any);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <PageHeader
        title="Time Schedule"
        description={'Jadwal pelaksanaan mingguan: ' + project.name}
      />
      <TimeScheduleClient data={scheduleData} projectName={project.name} />
    </div>
  );
}