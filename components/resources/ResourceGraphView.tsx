'use client';

import { useState, useMemo } from 'react';
import { Users, Package, Wrench, AlertTriangle, TrendingUp, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WeekCol {
  week_start: string;
  week_label: string;
}

interface ResourceRow {
  id: string;
  code: string | null;
  name: string;
  category: string | null;
  unit: string | null;
  weekly: number[];
  total_cost: number;
  overallocated_count: number;
}

interface WorkloadSummary {
  weeks: WeekCol[];
  resources: ResourceRow[];
  overallocated_total: number;
}

interface Props {
  data: WorkloadSummary;
  projectId: string;
  projectName: string;
}

export function ResourceGraphView({ data, projectId, projectName }: Props) {
  const [filter, setFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return data.resources;
    return data.resources.filter((r) => r.category === filter);
  }, [data.resources, filter]);

  const stats = useMemo(() => {
    const cats = { Upah: 0, Bahan: 0, Alat: 0 } as Record<string, number>;
    data.resources.forEach((r) => {
      const c = r.category || 'Bahan';
      cats[c] = (cats[c] || 0) + 1;
    });
    return {
      total: data.resources.length,
      upah: cats.Upah || 0,
      bahan: cats.Bahan || 0,
      alat: cats.Alat || 0,
    };
  }, [data.resources]);

  // Hitung max per resource (untuk color scale)
  const maxPerResource = useMemo(() => {
    const map = new Map<string, number>();
    data.resources.forEach((r) => {
      map.set(r.id, Math.max(1, ...r.weekly));
    });
    return map;
  }, [data.resources]);

  const fmtNum = (n: number) =>
    Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 });

  // Color scale: 0=none, low=light green, mid=yellow, high=red
  const cellColor = (value: number, max: number) => {
    if (value === 0) return 'bg-gray-50 text-gray-300';
    const ratio = value / max;
    if (ratio > 1.0) return 'bg-red-200 text-red-900 font-bold';
    if (ratio > 0.75) return 'bg-orange-200 text-orange-900 font-semibold';
    if (ratio > 0.5) return 'bg-amber-100 text-amber-900';
    if (ratio > 0.25) return 'bg-emerald-100 text-emerald-900';
    return 'bg-emerald-50 text-emerald-800';
  };

  if (data.weeks.length === 0 || data.resources.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg bg-white">
        <Layers className="h-12 w-12 mx-auto text-gray-400 mb-3" />
        <h3 className="font-semibold text-lg mb-1">Belum Ada Data Workload</h3>
        <p className="text-sm text-gray-500 max-w-md mx-auto">
          Workload akan muncul setelah Anda assign <strong>AHSP + Volume</strong> ke task
          dengan <strong>start date</strong> & <strong>finish date</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total Resource" value={stats.total} icon={Layers} color="blue" />
        <StatCard label="Upah" value={stats.upah} icon={Users} color="emerald" />
        <StatCard label="Bahan" value={stats.bahan} icon={Package} color="amber" />
        <StatCard label="Alat" value={stats.alat} icon={Wrench} color="violet" />
      </div>

      {/* Overallocation warning */}
      {data.overallocated_total > 0 && (
        <div className="border border-red-200 bg-red-50 rounded-lg p-3 flex items-center gap-2 text-sm text-red-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <div>
            <strong>{data.overallocated_total} minggu overallocated</strong> di{' '}
            {data.resources.filter((r) => r.overallocated_count > 0).length} resource.
            Cek sel berwarna merah untuk lihat detail.
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1 rounded-md border p-0.5">
          {(['all', 'Upah', 'Bahan', 'Alat'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded transition-colors',
                filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-gray-100 text-gray-600',
              )}
            >
              {f === 'all' ? `Semua (${stats.total})` : f}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[10px] text-gray-500">
          <span className="font-semibold">Intensitas:</span>
          <span className="w-3 h-3 rounded bg-emerald-50 border border-emerald-200"></span>
          <span>Rendah</span>
          <span className="w-3 h-3 rounded bg-amber-100 border border-amber-200"></span>
          <span>Sedang</span>
          <span className="w-3 h-3 rounded bg-orange-200 border border-orange-300"></span>
          <span>Tinggi</span>
          <span className="w-3 h-3 rounded bg-red-200 border border-red-300"></span>
          <span>Overallocated</span>
        </div>
      </div>

      {/* Heatmap Table */}
      <div className="border rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="text-xs" style={{ minWidth: '100%' }}>
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="sticky left-0 bg-gray-50 z-10 text-left px-3 py-2 font-semibold w-64 min-w-[256px] border-r">
                  Resource
                </th>
                <th className="text-right px-2 py-2 font-semibold w-20 border-r">
                  Total Cost
                </th>
                {data.weeks.map((w) => (
                  <th
                    key={w.week_start}
                    className="text-center px-1.5 py-2 font-semibold text-[10px] text-gray-600 w-16"
                    title={`Minggu mulai ${w.week_start}`}
                  >
                    {w.week_label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={data.weeks.length + 2} className="text-center py-8 text-gray-400">
                    Tidak ada resource cocok
                  </td>
                </tr>
              ) : (
                filtered.map((r) => {
                  const max = maxPerResource.get(r.id) || 1;
                  return (
                    <tr key={r.id} className="border-b last:border-0 hover:bg-blue-50/30">
                      <td className="sticky left-0 bg-white z-10 px-3 py-2 border-r">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              'text-[9px] px-1 py-0.5 rounded font-medium shrink-0',
                              r.category === 'Upah' && 'bg-emerald-100 text-emerald-700',
                              r.category === 'Bahan' && 'bg-amber-100 text-amber-700',
                              r.category === 'Alat' && 'bg-violet-100 text-violet-700',
                            )}
                          >
                            {r.category || 'Bahan'}
                          </span>
                          <span className="font-mono text-[10px] text-blue-600 shrink-0">
                            {r.code}
                          </span>
                          <span className="truncate" title={r.name}>
                            {r.name}
                          </span>
                        </div>
                        {r.overallocated_count > 0 && (
                          <div className="text-[9px] text-red-600 mt-0.5 flex items-center gap-1">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            {r.overallocated_count} minggu overallocated
                          </div>
                        )}
                      </td>
                      <td className="px-2 py-2 text-right font-mono text-[10px] border-r text-gray-700">
                        {r.total_cost > 0
                          ? 'Rp ' + (r.total_cost / 1000).toFixed(0) + 'k'
                          : '-'}
                      </td>
                      {r.weekly.map((v, wIdx) => (
                        <td
                          key={wIdx}
                          className={cn(
                            'text-center py-1.5 text-[10px] transition-colors',
                            cellColor(v, max),
                          )}
                          title={`${fmtNum(v)} ${r.unit || ''} - minggu ${data.weeks[wIdx].week_label}`}
                        >
                          {v > 0 ? fmtNum(v) : '·'}
                        </td>
                      ))}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-[11px] text-gray-500 flex items-start gap-1.5">
        <TrendingUp className="h-3 w-3 shrink-0 mt-0.5" />
        <div>
          Workload dihitung dengan membagi total units per task secara linear ke
          range tanggal task. Overallocated = total units/minggu &gt; kapasitas max
          (100 unit default).
        </div>
      </div>
    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================
function StatCard({ label, value, icon: Icon, color }: any) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    violet: 'bg-violet-50 text-violet-700 border-violet-200',
  };
  return (
    <div className={cn('border rounded-lg p-3 flex items-center gap-3', colors[color])}>
      <Icon className="h-6 w-6 shrink-0" />
      <div>
        <div className="text-[10px] uppercase tracking-wider opacity-80">{label}</div>
        <div className="text-xl font-bold">{value}</div>
      </div>
    </div>
  );
}