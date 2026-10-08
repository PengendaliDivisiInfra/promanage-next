export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { Users, ShieldAlert, Info, ArrowLeft, AlertTriangle } from 'lucide-react';
import { getVisibleProjects } from '@/lib/projects/queries';
import { buildPortfolioResources } from '@/lib/ipmr/build-portfolio-resources';
import { PageHeader } from '@/components/shared/page-header';

export default async function PortfolioResourcesPage() {
  const projects = await getVisibleProjects();
  const projectIds = projects.map((p) => p.id);
  const data = await buildPortfolioResources(projectIds);

  const fmtRp = (n: number) =>
    'Rp ' + Math.round(n).toLocaleString('id-ID', { maximumFractionDigits: 0 });
  const fmtNum = (n: number) => Math.round(n).toLocaleString('id-ID');

  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div>
        <Link
          href="/reports/portfolio"
          className="mb-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Kembali ke Portfolio Report
        </Link>
        <PageHeader
          title="Cross-Project Resource Capacity"
          description={'Agregat ' + projects.length + ' proyek untuk deteksi konflik SDM / alat - ' + (data?.period_label || '')}
          icon={Users}
        />
      </div>

      <div className="rounded-lg border-2 border-amber-300 bg-amber-50 p-4 text-xs">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="text-sm font-bold text-amber-900">PORTFOLIO VIEW - NOT AN OFFICIAL IPMR</p>
            <p className="mt-1 text-amber-800">
              Halaman ini menggabungkan resource dari semua proyek untuk deteksi benturan jadwal SDM/alat.
              Untuk analisa per kontrak, gunakan halaman <strong>Resource Sheet</strong> atau <strong>Resource Graph</strong> per proyek.
            </p>
          </div>
        </div>
      </div>

      {!data || data.families.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-card p-12 text-center">
          <Users className="mx-auto h-12 w-12 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">Belum ada resource ter-assign</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Resource akan muncul setelah task punya assignment (AHSP explosion atau manual).
          </p>
        </div>
      ) : (
        <>
          {/* Category summary */}
          <div className="grid gap-3 md:grid-cols-4">
            <CatStat
              label="Upah"
              count={data.by_category.upah.family_count}
              units={data.by_category.upah.total_units}
              cost={data.by_category.upah.total_cost}
              color="text-blue-700"
            />
            <CatStat
              label="Bahan"
              count={data.by_category.bahan.family_count}
              units={data.by_category.bahan.total_units}
              cost={data.by_category.bahan.total_cost}
              color="text-amber-700"
            />
            <CatStat
              label="Alat"
              count={data.by_category.alat.family_count}
              units={data.by_category.alat.total_units}
              cost={data.by_category.alat.total_cost}
              color="text-emerald-700"
            />
            <CatStat
              label="Lain-lain"
              count={data.by_category.other.family_count}
              units={data.by_category.other.total_units}
              cost={data.by_category.other.total_cost}
              color="text-slate-700"
            />
          </div>

          {/* Top overlap warning */}
          {data.top_overlap.length > 0 && (
            <div className="rounded-lg border border-red-200 bg-red-50/40 p-4">
              <div className="mb-3 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <h3 className="text-sm font-semibold text-red-900">
                  Resource Dipakai di Multi-Proyek ({data.top_overlap.length})
                </h3>
                <span className="ml-auto text-[10px] text-red-700">
                  Potensi benturan jadwal
                </span>
              </div>
              <div className="space-y-1.5">
                {data.top_overlap.map((f) => (
                  <div key={f.family_key} className="flex flex-wrap items-center gap-3 rounded border border-red-200 bg-white p-2 text-xs">
                    <span className={'inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold ' + catBadge(f.category)}>
                      {f.category.toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium">{f.family_name}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {f.unit || '-'}
                    </span>
                    <span className="shrink-0 font-mono text-[11px]">
                      <strong>{fmtNum(f.total_units)}</strong> unit total
                    </span>
                    <span className="shrink-0 inline-flex items-center rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                      {f.project_count} proyek
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Full table */}
          <div className="overflow-hidden rounded-lg border bg-white">
            <div className="border-b bg-gray-50 px-4 py-2">
              <h3 className="text-sm font-semibold">Resource Family Konsolidasi</h3>
              <p className="text-[10px] text-muted-foreground">
                {data.families.length} family - group by kategori + nama resource (case-insensitive)
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="border-b bg-gray-50 text-[10px] uppercase tracking-wide">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Resource</th>
                    <th className="w-20 px-2 py-2 text-center font-semibold">Kategori</th>
                    <th className="w-20 px-2 py-2 text-right font-semibold">Unit Total</th>
                    <th className="w-20 px-2 py-2 text-right font-semibold">Proyek</th>
                    <th className="w-24 px-2 py-2 text-right font-semibold">Peak Unit</th>
                    <th className="w-28 px-2 py-2 text-right font-semibold">Biaya Total</th>
                  </tr>
                </thead>
                <tbody>
                  {data.families.map((f) => (
                    <tr key={f.family_key} className="border-b last:border-0 hover:bg-slate-50">
                      <td className="px-3 py-2">
                        <div className="font-medium">{f.family_name}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {f.assignment_count} assignment - {f.unit || 'unit'}
                        </div>
                      </td>
                      <td className="px-2 py-2 text-center">
                        <span className={'inline-flex items-center rounded px-1.5 py-0.5 text-[9px] font-bold ' + catBadge(f.category)}>
                          {f.category}
                        </span>
                      </td>
                      <td className="px-2 py-2 text-right font-mono">{fmtNum(f.total_units)}</td>
                      <td className={'px-2 py-2 text-right font-mono ' + (f.project_count >= 2 ? 'font-bold text-red-600' : '')}>
                        {f.project_count}
                      </td>
                      <td className="px-2 py-2 text-right font-mono text-muted-foreground">
                        {fmtNum(f.peak_units)}
                        {data.weeks[f.peak_week_idx] && (
                          <span className="ml-1 text-[9px] opacity-70">
                            ({data.weeks[f.peak_week_idx].week_label})
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-2 text-right font-mono">{fmtRp(f.total_cost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4 text-xs text-muted-foreground">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium text-foreground">Cara pakai halaman ini</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>Resource digabung berdasarkan <strong>kategori + nama</strong> (case-insensitive) untuk deteksi benturan antar proyek.</li>
                  <li><strong>Proyek</strong> = jumlah proyek yang pakai resource family ini. Kalau &ge; 2, ada potensi konflik jadwal.</li>
                  <li><strong>Peak Unit</strong> = puncak pemakaian mingguan, dengan label minggu (format "DD Mon").</li>
                  <li>Untuk detail per proyek, buka <strong>Resource Sheet</strong> / <strong>Resource Graph</strong> di menu Resources.</li>
                  <li>Halaman ini untuk <em>capacity planning</em> Direksi - identifikasi kapan SDM/alat dipakai bersamaan.</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function CatStat({
  label, count, units, cost, color,
}: {
  label: string;
  count: number;
  units: number;
  cost: number;
  color?: string;
}) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={'mt-1 text-base font-bold ' + (color || '')}>{count} family</p>
      <p className="mt-0.5 text-[10px] text-muted-foreground">
        {Math.round(units).toLocaleString('id-ID')} unit - Rp {Math.round(cost).toLocaleString('id-ID')}
      </p>
    </div>
  );
}

function catBadge(cat: string): string {
  const c = (cat || '').toLowerCase();
  if (c === 'upah') return 'bg-blue-100 text-blue-800';
  if (c === 'bahan') return 'bg-amber-100 text-amber-800';
  if (c === 'alat') return 'bg-emerald-100 text-emerald-800';
  return 'bg-slate-100 text-slate-700';
}