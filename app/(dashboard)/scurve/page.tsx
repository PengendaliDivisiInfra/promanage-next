import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getSCurveData } from '@/app/actions/analytics';
import { PageHeader } from '@/components/shared/page-header';
import { SCurveChart } from '@/components/reports/SCurveChart';
import { redirect } from 'next/navigation';

export default async function SCurvePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Gunakan Admin Client agar bypass RLS dan pasti mendapat org_id
  const adminClient = createAdminClient();
  const { data: profile } = await (adminClient
    .from('profiles') as any)
    .select('org_id')
    .eq('id', user.id)
    .single();

  if (!profile?.org_id) {
    return (
      <div className="p-6">
        <PageHeader title="S-Curve" description="Anda belum memiliki organisasi." />
      </div>
    );
  }

  const { data: project } = await (adminClient
    .from('projects') as any)
    .select('id, name')
    .eq('org_id', profile.org_id)
    .limit(1)
    .single();

  if (!project) {
    return (
      <div className="p-6">
        <PageHeader title="S-Curve" description="Belum ada proyek aktif." />
      </div>
    );
  }

  const data = await getSCurveData(project.id);

  return (
    <div className="p-6 space-y-6">
      <PageHeader 
        title="S-Curve" 
        description={`Analisis Progress & Biaya Proyek: ${project.name}`} 
      />
      
      <div className="bg-white rounded-lg shadow-sm p-6 border">
        <SCurveChart data={data} />
      </div>
    </div>
  );
}