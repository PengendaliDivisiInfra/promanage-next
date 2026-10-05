'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { ProgressInputDialog } from './ProgressInputDialog';
import type { EvmTaskOutput } from '@/lib/tracking/evm';

export type TrackingRow = {
  id: string;
  task_code: string;
  name: string;
  start_date: string | null;
  finish_date: string | null;
  duration_days: number;
  expected: number;
  progress_pct: number;
  variance: number;
  status: string;
  statusColor: string;
  volume: number | null;
  volume_unit: string | null;
};

type Props = {
  rows: TrackingRow[];
  evmMap: Map<string, EvmTaskOutput>;
};

export function TrackingTable({ rows, evmMap }: Props) {
  const [editing, setEditing] = useState<TrackingRow | null>(null);

  return (
    <>
      <div className="border rounded-md overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-center px-2 py-2 font-semibold w-12">Update</th>
                <th className="text-left px-3 py-2 font-semibold w-20">Kode</th>
                <th className="text-left px-3 py-2 font-semibold">Nama Task</th>
                <th className="text-right px-3 py-2 font-semibold w-16">Bobot</th>
                <th className="text-left px-3 py-2 font-semibold w-24">Start</th>
                <th className="text-left px-3 py-2 font-semibold w-24">Finish</th>
                <th className="text-right px-3 py-2 font-semibold w-16">Durasi</th>
                <th className="text-right px-3 py-2 font-semibold w-16">PV</th>
                <th className="text-right px-3 py-2 font-semibold w-16">EV</th>
                <th className="text-right px-3 py-2 font-semibold w-20">SV</th>
                <th className="text-left px-3 py-2 font-semibold w-24">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="text-center py-10 text-gray-400">
                    Belum ada task di project ini
                  </td>
                </tr>
              ) : (
                rows.map((r) => {
                  const evm = evmMap.get(r.id);
                  const included = evm?.included_in_evm ?? false;
                  const svColor =
                    !evm || Math.abs(evm.sv) < 0.5
                      ? 'text-gray-500'
                      : evm.sv > 0
                        ? 'text-emerald-600'
                        : 'text-red-600';
                  return (
                    <tr
                      key={r.id}
                      className="border-b last:border-0 hover:bg-blue-50 cursor-pointer"
                      onClick={() => setEditing(r)}
                    >
                      <td className="px-2 py-1.5 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditing(r);
                          }}
                          className="rounded border border-blue-200 bg-blue-50 p-1 hover:bg-blue-100"
                          title="Update progress"
                        >
                          <Pencil className="h-3 w-3 text-blue-600" />
                        </button>
                      </td>
                      <td className="px-3 py-1.5 font-mono text-[10px] text-blue-600">{r.task_code}</td>
                      <td className="px-3 py-1.5 truncate max-w-xs">{r.name}</td>
                      <td className="px-3 py-1.5 text-right font-mono text-gray-700">
                        {included ? evm!.weight.toFixed(2) + '%' : '-'}
                      </td>
                      <td className="px-3 py-1.5 text-gray-600">{r.start_date || '-'}</td>
                      <td className="px-3 py-1.5 text-gray-600">{r.finish_date || '-'}</td>
                      <td className="px-3 py-1.5 text-right font-mono">{r.duration_days || 0}d</td>
                      <td className="px-3 py-1.5 text-right font-mono text-gray-500">
                        {included ? evm!.pv.toFixed(2) : '-'}
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono font-semibold">
                        {included ? evm!.ev.toFixed(2) : '-'}
                      </td>
                      <td className={'px-3 py-1.5 text-right font-mono font-semibold ' + svColor}>
                        {included ? (evm!.sv >= 0 ? '+' : '') + evm!.sv.toFixed(2) : '-'}
                      </td>
                      <td className="px-3 py-1.5">
                        <span className={'text-[10px] px-1.5 py-0.5 rounded font-medium ' + r.statusColor}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t bg-blue-50 px-3 py-2 text-[11px] text-blue-700 font-medium">
          Tips: klik ikon pensil atau baris untuk update progress. Kolom Bobot/PV/EV dihitung dari volume x unit_price.
        </div>
      </div>

      {editing && (
        <ProgressInputDialog
          key={editing.id}
          taskId={editing.id}
          taskCode={editing.task_code}
          taskName={editing.name}
          currentPct={editing.progress_pct}
          taskVolume={editing.volume}
          volumeUnit={editing.volume_unit}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}