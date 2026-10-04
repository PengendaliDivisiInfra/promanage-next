import { CalendarRange, Check, X } from 'lucide-react';
import { getCurrentProject } from '@/lib/supabase/project';
import { createAdminClient } from '@/lib/supabase/admin';
import { PageHeader } from '@/components/shared/page-header';

export const dynamic = 'force-dynamic';

export default async function LookaheadPage() {
  const project = await getCurrentProject();

  if (!project) {
    return (
      <div className="p-6">
        <PageHeader title="Lookahead" description="Belum ada project aktif." />
      </div>
    );
  }

  const admin = createAdminClient();

  // 7 hari kedepan
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  const todayStr = t.toISOString().split('T')[0];
  const t7 = new Date(t);
  t7.setDate(t7.getDate() + 7);
  const weekStr = t7.toISOString().split('T')[0];

  const { data: tasks } = await (admin.from('tasks') as any)
    .select('id, task_code, name, wbs, start_date, finish_date, duration_days, progress_pct, is_critical')
    .eq('project_id', project.id)
    .gte('start_date', todayStr)
    .lte('start_date', weekStr)
    .order('start_date', { ascending: true });

  const taskIds = (tasks || []).map((x: any) => x.id);

  const { data: readiness } = taskIds.length > 0
    ? await (admin.from('lookahead_readiness') as any)
        .select('task_id, material_ready, alat_ready, tenaga_ready, notes')
        .in('task_id', taskIds)
    : { data: [] };

  const readinessMap = new Map<string, any>();
  (readiness || []).forEach((r: any) => readinessMap.set(r.task_id, r));

  const rows = (tasks || []).map((task: any) => {
    const r = readinessMap.get(task.id) || {};
    const ready = [r.material_ready, r.alat_ready, r.tenaga_ready].filter(Boolean).length;
    return {
      ...task,
      material_ready: !!r.material_ready,
      alat_ready: !!r.alat_ready,
      tenaga_ready: !!r.tenaga_ready,
      ready_count: ready,
      ready_pct: Math.round((ready / 3) * 100),
    };
  });

  const stats = {
    total: rows.length,
    fullyReady: rows.filter((r: any) => r.ready_count === 3).length,
    partial: rows.filter((r: any) => r.ready_count > 0 && r.ready_count < 3).length,
    notReady: rows.filter((r: any) => r.ready_count === 0).length,
  };

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Lookahead"
        description={`Jadwal 7 hari ke depan (${todayStr} s/d ${weekStr}): ${project.name}`}
        icon={CalendarRange}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Task Minggu Ini" value={stats.total} color="blue" />
        <StatCard label="Siap 100%" value={stats.fullyReady} color="emerald" />
        <StatCard label="Partial" value={stats.partial} color="amber" />
        <StatCard label="Belum Siap" value={stats.notReady} color="red" />
      </div>

      <div className="border rounded-md overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-3 py-2 font-semibold w-20">Kode</th>
                <th className="text-left px-3 py-2 font-semibold">Nama Task</th>
                <th className="text-left px-3 py-2 font-semibold w-24">Start</th>
                <th className="text-left px-3 py-2 font-semibold w-24">Finish</th>
                <th className="text-center px-3 py-2 font-semibold w-16">Material</th>
                <th className="text-center px-3 py-2 font-semibold w-16">Alat</th>
                <th className="text-center px-3 py-2 font-semibold w-16">Tenaga</th>
                <th className="text-right px-3 py-2 font-semibold w-20">Ready</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-gray-400">
                    Tidak ada task dengan start date dalam 7 hari ke depan
                  </td>
                </tr>
              ) : (
                rows.map((r: any) => (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-blue-50/40">
                    <td className="px-3 py-2 font-mono text-[10px] text-blue-600">{r.task_code}</td>
                    <td className="px-3 py-2 truncate max-w-xs" title={r.name}>{r.name}</td>
                    <td className="px-3 py-2 text-gray-600">{r.start_date}</td>
                    <td className="px-3 py-2 text-gray-600">{r.finish_date || '-'}</td>
                    <td className="px-3 py-2 text-center">
                      {r.material_ready
                        ? <Check className="h-4 w-4 inline text-emerald-600" />
                        : <X className="h-4 w-4 inline text-gray-300" />}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {r.alat_ready
                        ? <Check className="h-4 w-4 inline text-emerald-600" />
                        : <X className="h-4 w-4 inline text-gray-300" />}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {r.tenaga_ready
                        ? <Check className="h-4 w-4 inline text-emerald-600" />
                        : <X className="h-4 w-4 inline text-gray-300" />}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <span className={`text-[10px] font-mono font-semibold ${
                        r.ready_pct === 100 ? 'text-emerald-600' :
                        r.ready_pct > 0 ? 'text-amber-600' : 'text-red-600'
                      }`}>
                        {r.ready_pct}%
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-gray-500">
        Readiness di-update via Task Sheet (fitur checklist material/alat/tenaga per task).
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
  };
  return (
    <div className={`border rounded-lg p-3 ${colors[color] || colors.blue}`}>
      <div className="text-[10px] uppercase tracking-wider opacity-80">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}