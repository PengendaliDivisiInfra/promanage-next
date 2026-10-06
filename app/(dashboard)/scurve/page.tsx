import { getCurrentProject } from '@/lib/supabase/project';
import { getSCurveData } from '@/app/actions/analytics';
import { getTasksByProject } from '@/lib/supabase/tasks';
import { buildSchedule } from '@/lib/scurve/build-schedule';
import { PageHeader } from '@/components/shared/page-header';
import { SCurveCombinedClient } from '@/components/reports/SCurveCombinedClient';

export const dynamic = 'force-dynamic';

export default async function SCurvePage() {
  const project = await getCurrentProject();

  if (!project) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <PageHeader
          title="S-Curve & Schedule"
          description="Belum ada project aktif. Buat project di menu Configuration > Projects."
        />
      </div>
    );
  }

  const [scurveData, tasks] = await Promise.all([
    getSCurveData(project.id),
    getTasksByProject(project.id),
  ]);

  const scheduleData = buildSchedule(tasks as any);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <PageHeader
        title="S-Curve &amp; Time Schedule"
        description={'Kurva S &amp; jadwal pelaksanaan mingguan: ' + project.name}
      />
      <SCurveCombinedClient
        scurveData={scurveData}
        scheduleData={scheduleData}
        projectName={project.name}
      />
    </div>
  );
}