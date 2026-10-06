'use client';

import { useState, useMemo, useTransition } from 'react';
import { toast } from 'sonner';
import { compareBaselineWithCurrent, diffBaselineSlots } from '@/app/actions/baseline-compare';
import { statusColor, statusLabel } from '@/lib/baseline/compare';
import type {
  BaselineSlot,
  BaselineVarianceRow,
  BaselineSummary,
} from '@/lib/baseline/types';

interface Props {
  slots: BaselineSlot[];
}

type Mode = 'vs_current' | 'slot_vs_slot';

function extractCount(data: any): number {
  if (!data) return 0;
  if (Array.isArray(data)) return data.length;
  return Array.isArray(data.tasks) ? data.tasks.length : 0;
}

function statBoxClass(tone: string): string {
  if (tone === 'emerald') return 'border-emerald-200 bg-emerald-50';
  if (tone === 'red') return 'border-red-200 bg-red-50';
  if (tone === 'blue') return 'border-blue-200 bg-blue-50';
  return 'border-gray-200';
}

function varianceTextClass(v: number): string {
  if (v > 0) return 'text-red-600';
  if (v < 0) return 'text-blue-600';
  return 'text-gray-600';
}

export default function BaselineCompareClient({ slots }: Props) {
  const [mode, setMode] = useState<Mode>('vs_current');
  const [slotA, setSlotA] = useState<number>(slots[0]?.slot ?? 1);
  const [slotB, setSlotB] = useState<number>(slots[1]?.slot ?? slots[0]?.slot ?? 1);
  const [rows, setRows] = useState<BaselineVarianceRow[]>([]);
  const [summary, setSummary] = useState<BaselineSummary | null>(null);
  const [pending, startTransition] = useTransition();

  const slotOptions = useMemo(
    () => slots.map(s => ({
      value: s.slot,
      label: s.name || ('Slot ' + String(s.slot)),
      count: extractCount(s.snapshot_data),
    })),
    [slots]
  );

  function load() {
    startTransition(async () => {
      try {
        if (mode === 'vs_current') {
          const res = await compareBaselineWithCurrent(slotA);
          if (!res) { toast.error('Slot tidak ditemukan'); return; }
          setRows(res.rows);
          setSummary(res.summary);
        } else {
          const res = await diffBaselineSlots(slotA, slotB);
          if (!res) { toast.error('Butuh 2 slot terisi'); return; }
          setRows(res);
          setSummary(null);
        }
        toast.success('Data berhasil dimuat');
      } catch (e: any) {
        toast.error(e?.message ?? 'Gagal memuat');
      }
    });
  }

  function exportCsv() {
    if (rows.length === 0) { toast.info('Belum ada data'); return; }
    const header = 'WBS,Name,Baseline Start,Baseline Finish,Current Start,Current Finish,Var Start (d),Var Finish (d),Status';
    const lines: string[] = [header];
    const esc = (v: any) => {
      const s = v === null || v === undefined ? '' : String(v);
      return '"' + s.replace(/"/g, '""') + '"';
    };
    for (const r of rows) {
      lines.push([
        esc(r.wbs),
        esc(r.name),
        esc(r.baseline_start),
        esc(r.baseline_finish),
        esc(r.current_start),
        esc(r.current_finish),
        String(r.variance_start_days),
        String(r.variance_days),
        esc(statusLabel(r.status)),
      ].join(','));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'baseline-compare-' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-lg border bg-white p-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Mode</label>
          <select
            className="rounded-md border px-3 py-2 text-sm"
            value={mode}
            onChange={e => setMode(e.target.value as Mode)}
          >
            <option value="vs_current">Baseline vs Current</option>
            <option value="slot_vs_slot">Slot vs Slot</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            {mode === 'slot_vs_slot' ? 'Slot (older)' : 'Baseline Slot'}
          </label>
          <select
            className="rounded-md border px-3 py-2 text-sm"
            value={slotA}
            onChange={e => setSlotA(Number(e.target.value))}
          >
            {slotOptions.map(o => (
              <option key={o.value} value={o.value}>{o.label} - {o.count} task</option>
            ))}
          </select>
        </div>

        {mode === 'slot_vs_slot' && (
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Slot (newer)</label>
            <select
              className="rounded-md border px-3 py-2 text-sm"
              value={slotB}
              onChange={e => setSlotB(Number(e.target.value))}
            >
              {slotOptions.map(o => (
                <option key={o.value} value={o.value}>{o.label} - {o.count} task</option>
              ))}
            </select>
          </div>
        )}

        <button
          onClick={load}
          disabled={pending}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending ? 'Memuat...' : 'Bandingkan'}
        </button>

        <button
          onClick={exportCsv}
          disabled={rows.length === 0}
          className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
        >
          Export CSV
        </button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
          <Stat label="Total" value={summary.total} />
          <Stat label="On Track" value={summary.onTrack} tone="emerald" />
          <Stat label="Delayed" value={summary.delayed} tone="red" />
          <Stat label="Advanced" value={summary.advanced} tone="blue" />
          <Stat label="Max Delay" value={String(summary.maxDelay) + ' d'} tone="red" />
          <Stat label="Avg Delay" value={String(summary.avgDelay) + ' d'} />
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-600">
            <tr>
              <th className="px-3 py-2">WBS</th>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Baseline</th>
              <th className="px-3 py-2">Current</th>
              <th className="px-3 py-2 text-right">Var (d)</th>
              <th className="px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-gray-500">
                  Belum ada data. Pilih slot + klik Bandingkan.
                </td>
              </tr>
            )}
            {rows.map(r => (
              <tr key={r.task_id} className="border-t hover:bg-gray-50">
                <td className="px-3 py-2 font-mono text-xs">{r.wbs}</td>
                <td className="px-3 py-2">{r.name}</td>
                <td className="px-3 py-2 text-xs text-gray-600">
                  {r.baseline_start ?? '-'} / {r.baseline_finish ?? '-'}
                </td>
                <td className="px-3 py-2 text-xs text-gray-800">
                  {r.current_start ?? '-'} / {r.current_finish ?? '-'}
                </td>
                <td className={'px-3 py-2 text-right font-mono ' + varianceTextClass(r.variance_days)}>
                  {(r.variance_days > 0 ? '+' : '') + String(r.variance_days)}
                </td>
                <td className="px-3 py-2">
                  <span className={'inline-block rounded border px-2 py-0.5 text-xs ' + statusColor(r.status)}>
                    {statusLabel(r.status)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value, tone = 'gray' }: { label: string; value: number | string; tone?: string }) {
  return (
    <div className={'rounded-lg border p-3 ' + statBoxClass(tone)}>
      <div className="text-xs text-gray-600">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}