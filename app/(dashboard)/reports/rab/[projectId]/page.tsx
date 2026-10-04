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