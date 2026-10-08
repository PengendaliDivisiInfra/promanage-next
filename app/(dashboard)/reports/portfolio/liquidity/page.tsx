export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { Droplet, ShieldAlert, Info, ArrowLeft, TrendingUp } from 'lucide-react';
import { getVisibleProjects } from '@/lib/projects/queries';
import { buildPortfolioLiquidity } from '@/lib/ipmr/build-portfolio-liquidity';
import { PageHeader } from '@/components/shared/page-header';

export default async function PortfolioLiquidityPage() {
  const projects = await getVisibleProjects();
  const projectIds = projects.map((p) => p.id);
  const data = await buildPortfolioLiquidity(projectIds);

  const fmtRp = (n: number) =>
    'Rp ' + Math.round(n).toLocaleString('id-ID', { maximumFractionDigits: 0 });
  const fmtRpShort = (n: number) => {
    const abs = Math.abs(n);
    if (abs >= 1e9) return 'Rp ' + (n / 1e9).toFixed(2) + 'M';
    if (abs >= 1e6) return 'Rp ' + (n / 1e6).toFixed(1) + 'jt';
    if (abs >= 1e3) return 'Rp ' + (n / 1e3).toFixed(0) + 'rb';
    return 'Rp ' + Math.round(n);
  };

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
          title="Portfolio Liquidity Calendar"
          description={'Proyeksi cash out bulanan ' + projects.length + ' proyek - ' + (data?.period_label || '')}
          icon={Droplet}
        />
      </div>

      <div className="rounded-lg border-2 border-amber-300 bg-amber-50 p-4 text-xs">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="text-sm font-bold text-amber-900">PORTFOLIO VIEW - NOT AN OFFICIAL IPMR</p>
            <p className="mt-1 text-amber-800">
              Estimasi cash out berdasarkan distribusi linear biaya task ke jadwal. Untuk perencanaan likuiditas
              dan treasury korporat. Data per kontrak tetap acuan IPMR per proyek.
            </p>
          </div>
        </div>
      </div>

      {!data || data.months.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-card p-12 text-center">
          <Droplet className="mx-auto h-12 w-12 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">Belum ada data jadwal + biaya task</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Pastikan task sudah punya start_date + finish_date + cost.
          </p>
        </div>
      ) : (
        <>
          {/* Totals */}
          <div className="grid gap-3 md:grid-cols-4">
            <Stat
              label="Total Planned"
              value={fmtRp(data.totals.total_planned)}
              sub="Cash out sesuai jadwal"
            />
            <Stat
              label="Total Actual"
              value={fmtRp(data.totals.total_actual)}
              sub={'Realisasi ' + ((data.totals.total_planned > 0 ? (data.totals.total_actual / data.totals.total_planned) * 100 : 0).toFixed(1)) + '%'}
              valueColor="text-amber-600"
            />
            <Stat
              label="Peak Month"
              value={fmtRpShort(data.totals.peak_month_value)}
              sub={data.months.find((m) => m.month_key === data.totals.peak_month_key)?.month_label || '-'}
              valueColor="text-red-600"
            />
            <Stat
              label="Rata-rata/Bulan"
              value={fmtRpShort(data.totals.avg_monthly)}
              sub="Rata-rata cash out bulanan"
            />
          </div>

          {/* Monthly table */}
          <div className="overflow-hidden rounded-lg border bg-white">
            <div className="border-b bg-gray-50 px-4 py-2">
              <h3 className="text-sm font-semibold">Cash Out Bulanan</h3>
              <p className="text-[10px] text-muted-foreground">
                {data.months.length} bulan - {data.projects.length} proyek aktif
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="border-b bg-gray-50 text-[10px] uppercase tracking-wide">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Bulan</th>
                    <th className="w-16 px-2 py-2 text-center font-semibold">Status</th>
                    <th className="w-32 px-3 py-2 text-right font-semibold">Planned</th>
                    <th className="w-32 px-3 py-2 text-right font-semibold">Actual</th>
                    <th className="w-32 px-3 py-2 text-right font-semibold">Forecast</th>
                    <th className="w-32 px-3 py-2 text-right font-semibold">Cum. Planned</th>
                    <th className="w-32 px-3 py-2 text-right font-semibold">Cum. Forecast</th>
                    <th className="w-16 px-2 py-2 text-center font-semibold">Proyek</th>
                  </tr>
                </thead>
                <tbody>
                  {data.months.map((m) => {
                    const isPeak = m.month_key === data.totals.peak_month_key;
                    return (
                      <tr
                        key={m.month_key}
                        className={
                          'border-b last:border-0 ' +
                          (m.is_current ? 'bg-blue-50/40 ' : '') +
                          (isPeak ? 'ring-1 ring-inset ring-red-200 ' : '')
                        }
                      >
                        <td className="px-3 py-2 font-mono font-medium">
                          {m.month_label}
                          {m.is_current && (
                            <span className="ml-2 inline-flex rounded bg-blue-100 px-1.5 py-0.5 text-[9px] font-bold text-blue-700">
                              NOW
                            </span>
                          )}
                          {isPeak && !m.is_current && (
                            <span className="ml-2 inline-flex rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold text-red-700">
                              PEAK
                            </span>
                          )}
                        </td>
                        <td className="px-2 py-2 text-center">
                          {m.is_past ? (
                            <span className="text-[10px] text-muted-foreground">Past</span>
                          ) : m.is_current ? (
                            <span className="text-[10px] font-medium text-blue-700">Current</span>
                          ) : (
                            <span className="text-[10px] text-amber-600">Future</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right font-mono">{fmtRp(m.planned_cash_out)}</td>
                        <td className="px-3 py-2 text-right font-mono text-amber-700">
                          {m.actual_cash_out > 0 ? fmtRp(m.actual_cash_out) : '-'}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-blue-700">{fmtRp(m.forecast_cash_out)}</td>
                        <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                          {fmtRp(m.cumulative_planned)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono">{fmtRp(m.cumulative_forecast)}</td>
                        <td className="px-2 py-2 text-center text-muted-foreground">{m.project_count}</td>
                      </tr>
                    );
                  })}
                  <tr className="border-t-2 border-slate-300 bg-slate-100 font-semibold">
                    <td colSpan={2} className="px-3 py-2 text-right">TOTAL</td>
                    <td className="px-3 py-2 text-right font-mono">{fmtRp(data.totals.total_planned)}</td>
                    <td className="px-3 py-2 text-right font-mono text-amber-700">{fmtRp(data.totals.total_actual)}</td>
                    <td className="px-3 py-2 text-right font-mono text-blue-700">{fmtRp(data.totals.total_forecast)}</td>
                    <td colSpan={3}></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Per-project breakdown */}
          {data.projects.length > 0 && (
            <div className="overflow-hidden rounded-lg border bg-white">
              <div className="border-b bg-gray-50 px-4 py-2">
                <h3 className="text-sm font-semibold">Breakdown Per Proyek</h3>
                <p className="text-[10px] text-muted-foreground">
                  Distribusi BAC per bulan (linear terhadap jadwal task)
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="border-b bg-gray-50 text-[10px] uppercase tracking-wide">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold">Proyek</th>
                      <th className="w-28 px-2 py-2 text-right font-semibold">BAC</th>
                      {data.months.map((m) => (
                        <th key={m.month_key} className="w-20 px-1 py-2 text-right font-semibold text-[9px]">
                          {m.month_label.split(' ')[0]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.projects.map((p) => (
                      <tr key={p.project_id} className="border-b last:border-0 hover:bg-slate-50">
                        <td className="px-3 py-2">
                          <Link href={'/reports/ipmr/' + p.project_id} className="font-medium text-blue-700 hover:underline">
                            {p.project_name}
                          </Link>
                          <div className="text-[10px] text-muted-foreground">[{p.project_code}]</div>
                        </td>
                        <td className="px-2 py-2 text-right font-mono">{fmtRp(p.bac)}</td>
                        {p.monthly_planned.map((v, i) => (
                          <td key={i} className="px-1 py-2 text-right font-mono text-[10px]">
                            {v > 0 ? fmtRpShort(v) : '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="rounded-lg border bg-card p-4 text-xs text-muted-foreground">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium text-foreground">Cara baca halaman ini</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li><strong>Planned Cash Out</strong> = distribusi BAC per bulan sesuai jadwal task (linear).</li>
                  <li><strong>Actual Cash Out</strong> = realisasi biaya yang terdistribusi ke bulan.</li>
                  <li><strong>Forecast</strong> = untuk bulan lewat pakai actual, untuk bulan ini+depan pakai planned.</li>
                  <li><strong>PEAK</strong> = bulan dengan cash out terbesar — perlu antisipasi likuiditas.</li>
                  <li>Data ini untuk <em>treasury planning</em> Direksi. Untuk per kontrak tetap IPMR per proyek.</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Stat({
  label, value, sub, valueColor,
}: {
  label: string;
  value: string;
  sub?: string;
  valueColor?: string;
}) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={'mt-1 text-base font-bold ' + (valueColor || '')}>{value}</p>
      {sub && <p className="mt-0.5 text-[10px] text-muted-foreground">{sub}</p>}
    </div>
  );
}