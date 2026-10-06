import { getCurrentProject } from '@/lib/supabase/project';
import { getSCurveData } from '@/app/actions/analytics';
import { getTasksByProject } from '@/lib/supabase/tasks';
import { buildSchedule } from '@/lib/scurve/build-schedule';
import { PageHeader } from '@/components/shared/page-header';
import { TimeScheduleClient } from '@/components/schedule/TimeScheduleClient';

export const dynamic = 'force-dynamic';

export default async function SCurvePage() {
  const project = await getCurrentProject();

  if (!project) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <PageHeader
          title="Time Schedule & S-Curve"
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

  // Compute final cumulative untuk header stats
  const finalPlan = scheduleData.planCumulative.length > 0
    ? scheduleData.planCumulative[scheduleData.planCumulative.length - 1]
    : 0;
  const finalActual = scheduleData.actualCumulative.length > 0
    ? scheduleData.actualCumulative[scheduleData.actualCumulative.length - 1]
    : 0;
  const deviation = finalPlan > 0 ? ((finalActual - finalPlan) / finalPlan) * 100 : 0;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <PageHeader
        title="Time Schedule & S-Curve"
        description={'Jadwal pelaksanaan + kurva S: ' + project.name}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="card-clean p-3">
          <div className="metric-label">Total Task</div>
          <div className="metric-lg text-2xl mt-1">{scheduleData.rows.length}</div>
        </div>
        <div className="card-clean p-3">
          <div className="metric-label">Durasi</div>
          <div className="metric-lg text-2xl mt-1">{scheduleData.weeks.length} <span className="text-sm font-normal text-muted-foreground">minggu</span></div>
        </div>
        <div className="card-accent card-accent-blue p-3">
          <div className="metric-label">Rencana Kumulatif</div>
          <div className="metric-lg text-2xl mt-1 text-blue-700">{finalPlan.toFixed(2)}%</div>
        </div>
        <div className={'p-3 ' + (deviation < -5 ? 'card-accent card-accent-crimson' : 'card-accent card-accent-emerald')}>
          <div className="metric-label">Realisasi Kumulatif</div>
          <div className={'metric-lg text-2xl mt-1 ' + (deviation < -5 ? 'text-destructive' : 'text-emerald-700')}>
            {finalActual.toFixed(2)}%
          </div>
          <div className="text-[10px] text-muted-foreground mt-0.5">
            Deviasi: {deviation.toFixed(2)}%
          </div>
        </div>
      </div>

      <TimeScheduleClient data={scheduleData} projectName={project.name} />
    </div>
  );
}