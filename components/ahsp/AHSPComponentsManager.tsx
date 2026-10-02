'use client';

import { useState, useTransition } from 'react';
import { addAHSPComponent, removeAHSPComponent } from '@/app/actions/ahsp';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import type { AHSPComponentWithHSD } from '@/lib/ahsp/types';

interface HSDOption {
  id: string;
  code: string;
  name: string;
  unit: string;
  base_price: number;
  actual_price: number;
  category: string;
}

interface AHSPComponentsManagerProps {
  ahspId: string;
  components: AHSPComponentWithHSD[];
  hsdList: HSDOption[];
  overheadPct: number;
  onUpdate?: () => void;
}

export function AHSPComponentsManager({
  ahspId,
  components,
  hsdList,
  overheadPct,
  onUpdate,
}: AHSPComponentsManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [selectedHsd, setSelectedHsd] = useState('');
  const [coefficient, setCoefficient] = useState('');

  const handleAdd = () => {
    if (!selectedHsd || !coefficient) {
      toast.error('Pilih HSD dan masukkan koefisien');
      return;
    }

    startTransition(async () => {
      const result = await addAHSPComponent(ahspId, selectedHsd, Number(coefficient));
      if (result.ok) {
        toast.success('Komponen ditambahkan');
        setSelectedHsd('');
        setCoefficient('');
        onUpdate?.();
      } else {
        toast.error(result.error || 'Gagal tambah komponen');
      }
    });
  };

  const handleRemove = (componentId: string) => {
    if (!confirm('Hapus komponen ini?')) return;
    startTransition(async () => {
      const result = await removeAHSPComponent(componentId);
      if (result.ok) {
        toast.success('Komponen dihapus');
        onUpdate?.();
      } else {
        toast.error(result.error || 'Gagal hapus komponen');
      }
    });
  };

  // Group components by type
  const grouped: Record<string, AHSPComponentWithHSD[]> = {
    Bahan: [], Upah: [], Alat: [],
  };
  components.forEach(c => {
    const type = c.component_type || 'Bahan';
    if (!grouped[type]) grouped[type] = [];
    grouped[type].push(c);
  });

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-4">
      {/* Add Form */}
      <div className="flex gap-2 items-end bg-gray-50 p-3 rounded-md border">
        <div className="flex-1">
          <label className="block text-xs font-medium mb-1">HSD</label>
          <select
            value={selectedHsd}
            onChange={e => setSelectedHsd(e.target.value)}
            className="w-full flex h-8 rounded-md border border-input bg-white px-2 text-xs"
          >
            <option value="">— Pilih HSD —</option>
            {['Bahan', 'Upah', 'Alat'].map(cat => (
              <optgroup key={cat} label={cat}>
                {hsdList.filter(h => h.category === cat).map(h => (
                  <option key={h.id} value={h.id}>
                    [{h.code}] {h.name} ({h.unit}) — {formatCurrency(h.base_price)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="w-32">
          <label className="block text-xs font-medium mb-1">Koefisien</label>
          <input
            type="number"
            step="0.000001"
            value={coefficient}
            onChange={e => setCoefficient(e.target.value)}
            placeholder="0.5"
            className="w-full flex h-8 rounded-md border border-input bg-white px-2 text-xs"
          />
        </div>
        <Button type="button" size="sm" onClick={handleAdd} disabled={isPending}>
          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
        </Button>
      </div>

      {/* Component List Grouped */}
      {(['Bahan', 'Upah', 'Alat'] as const).map(type => {
        const items = grouped[type] || [];
        if (items.length === 0) return null;
        const subtotalBase = items.reduce((s, c) => s + c.coefficient * Number(c.hsd.base_price || 0), 0);
        const subtotalActual = items.reduce((s, c) => s + c.coefficient * Number(c.hsd.actual_price || 0), 0);

        return (
          <div key={type} className="border rounded-md overflow-hidden">
            <div className="bg-gray-100 px-3 py-1.5 flex justify-between text-xs font-semibold">
              <span>{type}</span>
              <span className="font-mono">{formatCurrency(subtotalBase)}</span>
            </div>
            <table className="w-full text-xs">
              <tbody>
                {items.map(c => (
                  <tr key={c.id} className="border-t hover:bg-gray-50">
                    <td className="px-3 py-1.5 font-mono text-[10px] text-gray-500 w-16">{c.hsd.code}</td>
                    <td className="px-3 py-1.5">{c.hsd.name}</td>
                    <td className="px-3 py-1.5 text-center w-16">{c.hsd.unit}</td>
                    <td className="px-3 py-1.5 text-right font-mono w-20">{Number(c.coefficient).toFixed(4)}</td>
                    <td className="px-3 py-1.5 text-right font-mono w-32">{formatCurrency(Number(c.hsd.base_price))}</td>
                    <td className="px-3 py-1.5 text-right font-mono w-32 text-blue-600 font-semibold">
                      {formatCurrency(c.coefficient * Number(c.hsd.base_price))}
                    </td>
                    <td className="px-3 py-1.5 text-center w-10">
                      <button
                        type="button"
                        onClick={() => handleRemove(c.id)}
                        className="text-red-500 hover:text-red-700"
                        title="Hapus"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}

      {components.length === 0 && (
        <div className="text-center text-gray-500 text-xs py-4 border border-dashed rounded">
          Belum ada komponen. Tambahkan HSD di atas.
        </div>
      )}
    </div>
  );
}