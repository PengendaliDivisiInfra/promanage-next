import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { Database, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export const dynamic = 'force-dynamic';

function fmtRp(v: number | null | undefined): string {
  if (!v && v !== 0) return '-';
  return 'Rp ' + Number(v).toLocaleString('id-ID', { maximumFractionDigits: 0 });
}

export default async function MasterHSDPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const admin = createAdminClient();
  const { data: profile } = await (admin.from('profiles') as any)
    .select('org_id, role').eq('id', user.id).single();
  if (!profile?.org_id) redirect('/onboarding');
  if (!['owner', 'admin'].includes(profile.role)) redirect('/dashboard');

  const { data: hsdList } = await (admin.from('master_hsd') as any)
    .select('id, code, name, unit, base_price, actual_price, category')
    .eq('org_id', profile.org_id)
    .order('code', { ascending: true });

  const list = (hsdList as any[]) || [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <PageHeader
          title="Master HSD"
          description="Harga Satuan Dasar — referensi harga nasional (read-only)"
          icon={Database}
        />
        <Badge variant="secondary" className="gap-1.5 self-start">
          <Lock className="h-3 w-3" /> Master Reference
        </Badge>
      </div>

      <div className="card-accent card-accent-blue p-3 text-xs">
        <div className="font-medium">Master tidak bisa di-edit langsung</div>
        <div className="text-muted-foreground mt-0.5">
          Untuk override harga per-proyek (mis. harga supplier lokal), gunakan <b>HSD Book per Project</b> di Settings → Projects → [Pilih Proyek] → HSD.
        </div>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-clean">
            <thead>
              <tr>
                <th className="w-24">Kategori</th>
                <th className="w-32">Kode</th>
                <th>Nama</th>
                <th className="w-20">Satuan</th>
                <th className="w-32 text-right">Harga Dasar</th>
                <th className="w-32 text-right">Harga Aktual</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-muted-foreground">
                    Belum ada Master HSD.
                  </td>
                </tr>
              ) : (
                list.map((item: any) => (
                  <tr key={item.id}>
                    <td>
                      <span className={'badge-soft ' + (item.category === 'Bahan' ? 'badge-soft-blue' : item.category === 'Upah' ? 'badge-soft-emerald' : 'badge-soft-amber')}>
                        {item.category}
                      </span>
                    </td>
                    <td className="font-mono text-xs">{item.code}</td>
                    <td className="text-sm">{item.name}</td>
                    <td className="text-xs text-muted-foreground">{item.unit}</td>
                    <td className="text-right font-mono text-xs">{fmtRp(item.base_price)}</td>
                    <td className="text-right font-mono text-xs text-muted-foreground">{fmtRp(item.actual_price)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-muted-foreground text-center">
        Total: {list.length} item
      </div>
    </div>
  );
}