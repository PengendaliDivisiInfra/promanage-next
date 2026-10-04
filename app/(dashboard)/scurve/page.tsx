import { getCurrentProject } from '@/lib/supabase/project';
import { getSCurveData } from '@/app/actions/analytics';
import { PageHeader } from '@/components/shared/page-header';
import { SCurveChart } from '@/components/reports/SCurveChart';

export const dynamic = 'force-dynamic';

export default async function SCurvePage() {
  const project = await getCurrentProject();

  if (!project) {
    return (
      <div className="p-6">
        <PageHeader
          title="S-Curve"
          description="Belum ada project aktif. Buat project di menu Configuration > Projects."
        />
      </div>
    );
  }

  const scurveData = await getSCurveData(project.id);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="S-Curve"
        description={`Kurva progress kumulatif: ${project.name}`}
      />
      <SCurveChart data={scurveData} />
    </div>
  );
}