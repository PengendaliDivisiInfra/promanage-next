'use client';

import { AlertTriangle, Trash2 } from 'lucide-react';
import type { DraftComponent } from '@/lib/ahsp/types';

interface Props {
  row: DraftComponent;
  index: number;
  hsdOptions: any[];
  onChange: (tempId: string, patch: Partial<DraftComponent>) => void;
  onRemove: (tempId: string) => void;
  isDuplicate: boolean;
}

const fmtIDR = (n: number) =>
  new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .format(n || 0);

export function ComponentRowEditor({
  row, index, hsdOptions, onChange, onRemove, isDuplicate,
}: Props) {
  const subtotal = (row.coefficient || 0) * (row.base_price || 0);
  const zeroWarn = row.coefficient === 0;

  return (
    <tr className={
      isDuplicate ? 'bg-red-50'
      : zeroWarn  ? 'bg-yellow-50'
      : ''
    }>
      <td className="text-center text-xs text-gray-500 py-1">{index + 1}</td>
      <td className="py-1">
        <select
          value={row.hsd_id}
          onChange={(e) => {
            const hsd = hsdOptions.find((h) => h.id === e.target.value);
            if (hsd) {
              onChange(row.tempId, {
                hsd_id: hsd.id,
                hsd_code: hsd.code,
                hsd_name: hsd.name,
                hsd_unit: hsd.unit,
                base_price: hsd.base_price,
                actual_price: hsd.actual_price,
              });
            }
          }}
          className="w-full h-8 text-xs border border-gray-300 rounded px-2 bg-white"
        >
          <option value="">— Pilih HSD —</option>
          {hsdOptions.map((h) => (
            <option key={h.id} value={h.id}>
              [{h.code}] {h.name}
            </option>
          ))}
        </select>
        {isDuplicate && (
          <p className="text-[10px] text-red-600 mt-0.5 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" /> HSD duplikat
          </p>
        )}
        {zeroWarn && !isDuplicate && (
          <p className="text-[10px] text-yellow-700 mt-0.5 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" /> Koefisien 0
          </p>
        )}
      </td>
      <td className="text-center text-xs py-1">{row.hsd_unit || '—'}</td>
      <td className="py-1">
        <input
          type="number"
          step="0.00001"
          min="0"
          value={row.coefficient}
          onChange={(e) =>
            onChange(row.tempId, { coefficient: Number(e.target.value) })
          }
          className="w-24 h-8 text-xs border border-gray-300 rounded px-2 text-right"
        />
      </td>
      <td className="text-right text-xs font-mono py-1 px-2">
        {fmtIDR(row.base_price || 0)}
      </td>
      <td className="text-right text-xs font-mono font-semibold py-1 px-2">
        {fmtIDR(subtotal)}
      </td>
      <td className="text-center py-1">
        <button
          type="button"
          onClick={() => onRemove(row.tempId)}
          className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded p-1"
          title="Hapus komponen"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </td>
    </tr>
  );
}
