import { notFound, redirect } from 'next/navigation';
import { getCurrentProject } from '@/lib/supabase/project';
import Link from 'next/link';
import { ChevronLeft, FileText } from 'lucide-react';
import { buildRabData } from '@/lib/rab/generate-rab';
import { RabPreviewClient } from '@/components/reports/RabPreviewClient';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/shared/page-header';

export const dynamic = 'force-dynamic';

export default async function RabReportPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  // Guard: kalau projectId di URL != current project, redirect ke index
  const currentProject = await getCurrentProject();
  if (currentProject && currentProject.id !== projectId) {
    redirect('/reports/rab');
  }

  const data = await buildRabData(projectId);
  if (!data) notFound();

  const fmt = (n: number) =>
    'Rp ' + n.toLocaleString('id-ID', { maximumFractionDigits: 0 });

  return (
    <div className="container mx-auto py-6 px-4 max-w-5xl space-y-6">
      <div>
        <Link
          href={`/settings/projects/${projectId}`}
          className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-2"
        >
          <ChevronLeft className="h-3 w-3" /> Kembali ke Proyek
        </Link>
        <PageHeader
          title="RAB — Rencana Anggaran Biaya"
          description={`${data.project.name} · [${data.project.code}]`}
        />
      </div>

      <RabPreviewClient data={data} />

      {/* Preview summary cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total Pekerjaan" value={fmt(data.total_rab)} />
        <StatCard
          label={`Overhead (${data.overhead_pct}%)`}
          value={fmt(data.total_overhead)}
        />
        <StatCard
          label={`SMKK (${data.smkk_pct}%)`}
          value={fmt(data.total_smkk)}
        />
        <StatCard
          label="Grand Total"
          value={fmt(data.grand_total)}
          highlight
        />
      </div>

      {/* AHSP Recap */}
      {data.ahsp_summary.length > 0 && (
        <div className="border rounded-lg overflow-hidden bg-white">
          <div className="bg-gray-50 px-4 py-2 border-b">
            <h3 className="font-semibold text-sm">Rekapitulasi per AHSP Code</h3>
            <p className="text-[10px] text-muted-foreground">
              Grouping pekerjaan berdasarkan kode AHSP SE 47/2026
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-3 py-2 font-semibold w-24">Kode</th>
                  <th className="text-left px-3 py-2 font-semibold">Deskripsi</th>
                  <th className="text-right px-3 py-2 font-semibold w-16">Task</th>
                  <th className="text-right px-3 py-2 font-semibold w-24">Volume</th>
                  <th className="text-right px-3 py-2 font-semibold w-32">Total Cost</th>
                  <th className="text-right px-3 py-2 font-semibold w-16">%</th>
                </tr>
              </thead>
              <tbody>
                {data.ahsp_summary.map((a) => {
                  const pct = data.total_rab > 0 ? (a.total_cost / data.total_rab) * 100 : 0;
                  return (
                    <tr key={a.ahsp_code} className="border-b last:border-0 hover:bg-blue-50/40">
                      <td className="px-3 py-2 font-mono text-[10px] text-blue-700 font-semibold">
                        {a.ahsp_code}
                      </td>
                      <td className="px-3 py-2 truncate max-w-md" title={a.ahsp_description || ''}>
                        {a.ahsp_description || '-'}
                      </td>
                      <td className="px-3 py-2 text-right font-mono">{a.task_count}</td>
                      <td className="px-3 py-2 text-right font-mono">
                        {a.total_volume.toLocaleString('id-ID', { maximumFractionDigits: 2 })}{' '}
                        <span className="text-gray-500">{a.unit || ''}</span>
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-semibold">
                        {fmt(a.total_cost)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-[10px] text-gray-500">
                        {pct.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
                <tr className="border-t-2 border-gray-300 bg-gray-50 font-semibold">
                  <td colSpan={4} className="px-3 py-2 text-right">TOTAL</td>
                  <td className="px-3 py-2 text-right font-mono">{fmt(data.total_rab)}</td>
                  <td className="px-3 py-2 text-right font-mono text-[10px]">100%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Resources summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Total Upah"
          value={fmt(data.resources.total_upah)}
          subtitle={`${data.resources.upah.length} item`}
        />
        <StatCard
          label="Total Bahan"
          value={fmt(data.resources.total_bahan)}
          subtitle={`${data.resources.bahan.length} item`}
        />
        <StatCard
          label="Total Alat"
          value={fmt(data.resources.total_alat)}
          subtitle={`${data.resources.alat.length} item`}
        />
      </div>

      {/* Info preview */}
      <div className="rounded-lg border bg-muted/30 p-4 text-sm space-y-1">
        <p className="font-medium">Preview & Download</p>
        <p className="text-muted-foreground text-xs">
          Klik <b>Print Preview</b> untuk membuka PDF di tab baru (bisa langsung print via Ctrl+P).
          Atau <b>Download PDF</b> untuk menyimpan file ke komputer.
        </p>
        <p className="text-muted-foreground text-xs">
          PDF berisi: Cover + RAB lengkap + Rekapitulasi Sumber Daya + Lembar Pengesahan.
        </p>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  subtitle,
  highlight,
}: {
  label: string;
  value: string;
  subtitle?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-4 ${
        highlight ? 'bg-primary/5 border-primary/30' : 'bg-card'
      }`}
    >
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-bold mt-1">{value}</p>
      {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
    </div>
  );
}