import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getAHSPList } from '@/app/actions/ahsp';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { AHSPFormDialog } from '@/components/ahsp/AHSPFormDialog';
import { AHSPCard } from '@/components/ahsp/AHSPCard';
import { Calculator } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function CalculatorPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const adminClient = createAdminClient();
  const { data: profile } = await (adminClient.from('profiles') as any)
    .select('org_id').eq('id', user?.id || '').single();

  const ahspList = await getAHSPList();

  // Fetch HSD list untuk dropdown di AHSPCard
  const { data: hsdList } = await (adminClient.from('master_hsd') as any)
    .select('id, code, name, unit, base_price, actual_price, category')
    .eq('org_id', profile?.org_id || '')
    .order('category', { ascending: true })
    .order('code', { ascending: true });

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <PageHeader 
          title="Calculator AHSP" 
          description="Analisis Harga Satuan Pekerjaan sesuai SE DJBK 68/2024"
        />
        <AHSPFormDialog />
      </div>

      {ahspList.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-8 border">
          <EmptyState 
            title="Belum Ada AHSP" 
            description="Klik 'Tambah AHSP' untuk mulai membuat analisa harga satuan pekerjaan."
            icon={Calculator}
          />
        </div>
      ) : (
        <div className="space-y-4">
          {ahspList.map((ahsp: any) => (
            <AHSPCard
              key={ahsp.id}
              ahsp={ahsp}
              hsdList={hsdList || []}
            />
          ))}
        </div>
      )}
    </div>
  );
}