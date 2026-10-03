'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Package, Users, Wrench, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResourceRow {
  hsd_id: string;
  code: string;
  name: string;
  category: string;
  native_unit: string;
  normalized_unit: string | null;
  total_native: number;
  total_normalized: number;
  rows_count: number;
}

interface Props {
  data: ResourceRow[];
  projectId: string;
  projectName: string;
}

export function ResourceSheetClient({ data, projectId, projectName }: Props) {
  const [filter, setFilter] = useState<string>('all');

  const grouped = useMemo(() => {
    const g: Record<string, ResourceRow[]> = { Upah: [], Bahan: [], Alat: [] };
    data.forEach(r => {
      const c = r.category || 'Bahan';
      if (!g[c]) g[c] = [];
      g[c].push(r);
    });
    return g;
  }, [data]);

  const stats = useMemo(() => ({
    Upah: grouped.Upah.length,
    Bahan: grouped.Bahan.length,
    Alat: grouped.Alat.length,
    total: data.length,
  }), [grouped, data]);

  const fmtNum = (n: number, dec = 2) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: dec });

  const handleExport = () => {
    const headers = ['Kategori', 'Kode', 'Nama', 'Total Native', 'Satuan Native', 'Total Normalized', 'Satuan Normalized'];
    const rows = data.map(r => [
      r.category, r.code, r.name,
      r.total_native.toFixed(4), r.native_unit,
      r.total_normalized ? r.total_normalized.toFixed(4) : '',
      r.normalized_unit || '',
    ]);
    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resource-sheet-${projectName.replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (data.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg bg-white">
        <Users className="h-10 w-10 mx-auto text-gray-400 mb-3" />
        <h3 className="font-semibold text-lg mb-1">Belum Ada Resource</h3>
        <p className="text-sm text-gray-500 mb-2 max-w-md mx-auto">
          Assign <strong>AHSP + Volume</strong> ke task di halaman <strong>Task Sheet</strong>, lalu klik tombol <strong>Recalc Resource</strong>.
        </p>
      </div>
    );
  }

  const StatCard = ({ label, value, icon: Icon, color }: any) => {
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
  };

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total Resource" value={stats.total} icon={Layers} color="blue" />
        <StatCard label="Upah" value={stats.Upah} icon={Users} color="emerald" />
        <StatCard label="Bahan" value={stats.Bahan} icon={Package} color="amber" />
        <StatCard label="Alat" value={stats.Alat} icon={Wrench} color="violet" />
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1 rounded-md border p-0.5">
          {(['all', 'Upah', 'Bahan', 'Alat'] as const).map(f => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded transition-colors',
                filter === f ? 'bg-primary text-primary-foreground' : 'hover:bg-gray-100 text-gray-600'
              )}
            >
              {f === 'all' ? `Semua (${stats.total})` : `${f} (${stats[f as 'Upah' | 'Bahan' | 'Alat']})`}
            </button>
          ))}
        </div>

        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4 mr-1" />
          Export CSV
        </Button>
      </div>

      {/* Tables per kategori */}
      {(['Upah', 'Bahan', 'Alat'] as const).map(cat => {
        if (filter !== 'all' && filter !== cat) return null;
        const items = grouped[cat] || [];
        if (items.length === 0) return null;

        const iconMap = { Upah: Users, Bahan: Package, Alat: Wrench };
        const Icon = iconMap[cat];

        return (
          <div key={cat} className="border rounded-md overflow-hidden bg-white">
            <div className="bg-gray-100 px-3 py-2 flex items-center justify-between border-b">
              <span className="font-semibold text-sm flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {cat}
              </span>
              <span className="text-xs text-gray-500">{items.length} jenis resource</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold w-20">Kode</th>
                    <th className="text-left px-3 py-2 font-semibold">Nama</th>
                    <th className="text-right px-3 py-2 font-semibold w-28">Total Native</th>
                    <th className="text-right px-3 py-2 font-semibold w-32">Setelah Konversi</th>
                    <th className="text-right px-3 py-2 font-semibold w-20">Dipakai</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(r => (
                    <tr key={r.hsd_id} className="border-b last:border-0 hover:bg-blue-50/40">
                      <td className="px-3 py-1.5 font-mono text-[11px] text-gray-700">{r.code}</td>
                      <td className="px-3 py-1.5">{r.name}</td>
                      <td className="px-3 py-1.5 text-right font-mono">
                        {fmtNum(r.total_native)} <span className="text-gray-500">{r.native_unit}</span>
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono text-blue-700 font-semibold">
                        {r.total_normalized ? (
                          <>
                            {fmtNum(r.total_normalized)} <span className="text-gray-500">{r.normalized_unit}</span>
                          </>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-3 py-1.5 text-right text-gray-500 text-[10px]">
                        {r.rows_count} task
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}

      <div className="text-xs text-gray-500">
        💡 Data di-refresh setiap task di-update. Klik <strong>Recalc Resource</strong> di Task Sheet untuk hitung ulang.
      </div>
    </div>
  );
}