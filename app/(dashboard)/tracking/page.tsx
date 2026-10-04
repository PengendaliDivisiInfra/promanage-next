import { BarChart3 } from 'lucide-react';
import { getCurrentProject } from '@/lib/supabase/project';
import { getTasksByProject } from '@/lib/supabase/tasks';
import { PageHeader } from '@/components/shared/page-header';

export const dynamic = 'force-dynamic';

function today() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function diffDays(a: Date, b: Date) {
  return Math.round((a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24));
}

export default async function TrackingPage() {
  const project = await getCurrentProject();

  if (!project) {
    return (
      <div className="p-6">
        <PageHeader title="Tracking" description="Belum ada project aktif." />
      </div>
    );
  }

  const tasks = await getTasksByProject(project.id);
  const t = today();

  const rows = tasks.map((task: any) => {
    const start = task.start_date ? new Date(task.start_date) : null;
    const finish = task.finish_date ? new Date(task.finish_date) : null;
    const pct = Number(task.progress_pct || 0);

    // Expected progress sampai hari ini (simple linear)
    let expected = 0;
    if (start && finish && finish > start) {
      const total = diffDays(finish, start) + 1;
      const elapsed = Math.max(0, Math.min(total, diffDays(t, start) + 1));
      expected = Math.round((elapsed / total) * 100);
    }

    const variance = pct - expected;

    let status = 'Belum Mulai';
    let statusColor = 'bg-gray-100 text-gray-700';
    if (pct >= 100) {
      status = 'Selesai';
      statusColor = 'bg-emerald-100 text-emerald-700';
    } else if (pct > 0) {
      status = 'Berjalan';
      statusColor = 'bg-blue-100 text-blue-700';
      if (finish && finish < t) {
        status = 'Terlambat';
        statusColor = 'bg-red-100 text-red-700';
      }
    } else if (finish && finish < t) {
      status = 'Overdue';
      statusColor = 'bg-red-100 text-red-700';
    }

    return {
      ...task,
      expected,
      variance,
      status,
      statusColor,
    };
  });

  const stats = {
    total: rows.length,
    notStarted: rows.filter((r: any) => r.status === 'Belum Mulai').length,
    inProgress: rows.filter((r: any) => r.status === 'Berjalan').length,
    done: rows.filter((r: any) => r.status === 'Selesai').length,
    late: rows.filter((r: any) => r.status === 'Terlambat' || r.status === 'Overdue').length,
  };

  const avgProgress = rows.length > 0
    ? Math.round(rows.reduce((s: number, r: any) => s + Number(r.progress_pct || 0), 0) / rows.length)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Tracking"
        description={`Pantau progress aktual vs baseline: ${project.name}`}
        icon={BarChart3}
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard label="Total Task" value={stats.total} color="blue" />
        <StatCard label="Belum Mulai" value={stats.notStarted} color="gray" />
        <StatCard label="Berjalan" value={stats.inProgress} color="blue" />
        <StatCard label="Selesai" value={stats.done} color="emerald" />
        <StatCard label="Terlambat" value={stats.late} color="red" />
      </div>

      <div className="border rounded-lg p-4 bg-white">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase text-gray-600">Progress Keseluruhan</span>
          <span className="text-2xl font-bold text-blue-700">{avgProgress}%</span>
        </div>
        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all"
            style={{ width: `${avgProgress}%` }}
          />
        </div>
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
                <th className="text-right px-3 py-2 font-semibold w-16">Durasi</th>
                <th className="text-right px-3 py-2 font-semibold w-16">Plan</th>
                <th className="text-right px-3 py-2 font-semibold w-16">Actual</th>
                <th className="text-right px-3 py-2 font-semibold w-20">Variance</th>
                <th className="text-left px-3 py-2 font-semibold w-24">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-10 text-gray-400">
                    Belum ada task di project ini
                  </td>
                </tr>
              ) : (
                rows.map((r: any) => (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-blue-50/40">
                    <td className="px-3 py-2 font-mono text-[10px] text-blue-600">{r.task_code}</td>
                    <td className="px-3 py-2 truncate max-w-xs" title={r.name}>{r.name}</td>
                    <td className="px-3 py-2 text-gray-600">{r.start_date || '-'}</td>
                    <td className="px-3 py-2 text-gray-600">{r.finish_date || '-'}</td>
                    <td className="px-3 py-2 text-right font-mono">{r.duration_days || 0}d</td>
                    <td className="px-3 py-2 text-right font-mono text-gray-500">{r.expected}%</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold">{r.progress_pct || 0}%</td>
                    <td className={`px-3 py-2 text-right font-mono font-semibold ${r.variance < 0 ? 'text-red-600' : r.variance > 0 ? 'text-emerald-600' : 'text-gray-500'}`}>
                      {r.variance > 0 ? '+' : ''}{r.variance}%
                    </td>
                    <td className="px-3 py-2">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${r.statusColor}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    gray: 'bg-gray-50 text-gray-700 border-gray-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    red: 'bg-red-50 text-red-700 border-red-200',
  };
  return (
    <div className={`border rounded-lg p-3 ${colors[color] || colors.gray}`}>
      <div className="text-[10px] uppercase tracking-wider opacity-80">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}