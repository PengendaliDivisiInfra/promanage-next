'use client';

import { useMemo } from 'react';

type TargetRow = {
  id: string;
  task_id: string;
  target_date: string;
  target_volume: number;
  actual_volume: number | null;
  volume_unit: string | null;
  tasks: { task_code: string; name: string; wbs: string | null; outline_level: number | null; is_summary: boolean | null } | null;
};

type Props = { rows: TargetRow[] };

function pickTask(r: TargetRow) {
  return r.tasks;
}

export function DailyTargetTable({ rows }: Props) {
  const { dates, taskMap } = useMemo(() => {
    const ds = Array.from(new Set(rows.map((r) => r.target_date))).sort();
    const tm = new Map<string, { task_code: string; name: string; wbs: string; dateMap: Map<string, TargetRow> }>();

    for (const r of rows) {
      const t = pickTask(r);
      if (!t) continue;
      const key = r.task_id;
      if (!tm.has(key)) {
        tm.set(key, {
          task_code: t.task_code,
          name: t.name,
          wbs: t.wbs || '',
          dateMap: new Map(),
        });
      }
      tm.get(key)!.dateMap.set(r.target_date, r);
    }

    return { dates: ds, taskMap: tm };
  }, [rows]);

  const sortedTasks = useMemo(() => {
    return Array.from(taskMap.entries()).sort((a, b) => {
      const wa = a[1].wbs;
      const wb = b[1].wbs;
      return wa.localeCompare(wb, undefined, { numeric: true });
    });
  }, [taskMap]);

  const fmtNum = (n: number) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 });

  if (rows.length === 0) {
    return (
      <div className="border rounded-lg p-8 text-center bg-white text-sm text-gray-500">
        Belum ada target. Klik <strong>Hitung Target</strong> di atas.
      </div>
    );
  }

  return (
    <div className="border rounded-md overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <table className="text-xs border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-3 py-2 font-semibold sticky left-0 bg-gray-50 z-10 border-r min-w-[280px]">
                Task
              </th>
              {dates.map((d) => (
                <th
                  key={d}
                  className="text-center px-2 py-2 font-semibold border-r whitespace-nowrap min-w-[80px]"
                >
                  {d.slice(5)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedTasks.map(([taskId, info]) => (
              <tr key={taskId} className="border-b last:border-0 hover:bg-blue-50/30">
                <td className="px-3 py-1.5 sticky left-0 bg-white z-10 border-r">
                  <div className="font-mono text-[10px] text-blue-600">{info.task_code}</div>
                  <div className="truncate max-w-[260px]" title={info.name}>
                    {info.name}
                  </div>
                </td>
                {dates.map((d) => {
                  const cell = info.dateMap.get(d);
                  if (!cell) {
                    return (
                      <td key={d} className="px-2 py-1.5 text-center text-gray-300 border-r">
                        -
                      </td>
                    );
                  }
                  const target = Number(cell.target_volume);
                  const actual = cell.actual_volume ?? 0;
                  const ratio = target > 0 ? actual / target : 0;
                  const bg =
                    cell.actual_volume === null
                      ? ''
                      : ratio >= 1
                        ? 'bg-emerald-50 text-emerald-700'
                        : ratio >= 0.8
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-red-50 text-red-700';
                  return (
                    <td
                      key={d}
                      className={'px-2 py-1.5 text-center border-r ' + bg}
                      title={
                        'Target: ' + fmtNum(target) + ' | Aktual: ' + fmtNum(actual)
                      }
                    >
                      <div className="font-semibold">{fmtNum(target)}</div>
                      {cell.actual_volume !== null && (
                        <div className="text-[10px] opacity-70">{fmtNum(actual)}</div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t bg-blue-50 px-3 py-2 text-[11px] text-blue-700 font-medium">
        Angka atas = target. Angka bawah = aktual. Warna: hijau &gt;=100%, kuning 80-99%, merah &lt;80%.
      </div>
    </div>
  );
}