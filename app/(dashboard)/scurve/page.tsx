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

  // Fetch progress history untuk realisasi kumulatif
  const supabase: any = await (await import('@/lib/supabase/server')).createClient();
  const { data: progressHistory } = await supabase
    .from('progress_history')
    .select('task_id, progress_pct, recorded_at')
    .eq('project_id', project.id)
    .order('recorded_at', { ascending: true });

  const scheduleData = buildSchedule(tasks as any, (progressHistory || []) as any);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <PageHeader
        title="S-Curve & Time Schedule"
        description={'Kurva S & jadwal pelaksanaan mingguan: ' + project.name}
      />
      <SCurveCombinedClient
        scurveData={scurveData}
        scheduleData={scheduleData}
        projectName={project.name}
      />
    </div>
  );
}