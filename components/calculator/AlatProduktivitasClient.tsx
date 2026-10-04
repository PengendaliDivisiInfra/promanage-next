'use client';

import { useState, useMemo, useTransition } from 'react';
import { toast } from 'sonner';
import { Loader2, Calculator, FileText, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  calculateProduktivitas,
  validateProduktivitasInput,
} from '@/lib/alat/produktivitas';
import {
  type AlatKategori,
  type AlatProduktivitasRow,
  type ProduktivitasInput,
  PRODUKTIVITAS_FORMULA,
  PRODUKTIVITAS_LIMITS,
} from '@/lib/alat/types';

interface Props {
  alatList: AlatProduktivitasRow[];
  onPreviewAHSP?: (alatId: string, input: Partial<ProduktivitasInput>) => Promise<any>;
}

const fmtNum = (n: number, digits = 2) =>
  new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n || 0);

export function AlatProduktivitasClient({ alatList, onPreviewAHSP }: Props) {
  const [selectedId, setSelectedId] = useState<string>(alatList[0]?.id || '');
  const [input, setInput] = useState<Partial<ProduktivitasInput>>({});
  const [isPreviewing, startPreview] = useTransition();

  const selected = useMemo(
    () => alatList.find((a) => a.id === selectedId) || null,
    [alatList, selectedId]
  );

  // Merge input dengan default dari selected alat
  const effectiveInput: Partial<ProduktivitasInput> = useMemo(() => {
    if (!selected) return input;
    return {
      kategori: selected.kategori,
      kapasitas_bucket: input.kapasitas_bucket ?? selected.kapasitas_bucket,
      fill_factor: input.fill_factor ?? selected.fill_factor_default,
      cycle_time_detik: input.cycle_time_detik ?? selected.cycle_time_detik,
      efisiensi: input.efisiensi ?? selected.efisiensi_default,
      swell_factor: input.swell_factor ?? selected.swell_factor_default,
      jumlah_siklus: input.jumlah_siklus ?? 5,
    };
  }, [selected, input]);

  const result = useMemo(
    () => calculateProduktivitas(effectiveInput),
    [effectiveInput]
  );

  const errors = useMemo(
    () => validateProduktivitasInput(effectiveInput),
    [effectiveInput]
  );

  const update = (key: keyof ProduktivitasInput, value: number) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const resetToDefault = () => {
    setInput({});
    toast.info('Parameter direset ke default alat');
  };

  const handlePreviewAHSP = () => {
    if (!selected || !onPreviewAHSP) return;
    if (errors.length > 0) {
      toast.error(errors.join('; '));
      return;
    }
    startPreview(async () => {
      const res = await onPreviewAHSP(selected.id, effectiveInput);
      if (!res?.ok) toast.error(res?.error || 'Gagal generate preview');
    });
  };

  const fieldConfig: Array<{
    key: keyof ProduktivitasInput;
    label: string;
    step: number;
    showFor?: AlatKategori[];
  }> = [
    { key: 'kapasitas_bucket', label: 'Kapasitas Bucket (m3)', step: 0.1 },
    { key: 'fill_factor', label: 'Fill Factor (0.3 - 1.0)', step: 0.05 },
    { key: 'cycle_time_detik', label: 'Cycle Time (detik)', step: 1 },
    { key: 'efisiensi', label: 'Efisiensi (0.3 - 1.0)', step: 0.01 },
    { key: 'swell_factor', label: 'Swell Factor (0.3 - 1.0)', step: 0.05 },
    { key: 'jumlah_siklus', label: 'Jumlah Siklus (bucket per trip)', step: 1, showFor: ['dump_truck'] },
  ];

  if (alatList.length === 0) {
    return (
      <div className="text-center text-gray-500 py-12 border border-dashed rounded-md">
        <Calculator className="h-10 w-10 mx-auto mb-3 text-gray-400" />
        <p className="text-sm font-medium">Belum ada data alat produktivitas</p>
        <p className="text-xs mt-1">Seed 15 alat umum perlu dijalankan di database</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Kolom kiri: Input */}
      <div className="lg:col-span-2 space-y-4">
        {/* Pilih Alat */}
        <div>
          <label className="block text-sm font-medium mb-1.5">Pilih Alat</label>
          <select
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setInput({});
            }}
            className="w-full flex h-10 rounded-md border border-gray-300 bg-white px-3 text-sm"
          >
            {alatList.map((alat) => (
              <option key={alat.id} value={alat.id}>
                [{alat.kategori}] {alat.nama}
              </option>
            ))}
          </select>
        </div>

        {/* Info Formula */}
        {selected && (
          <div className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-[11px] text-blue-900">
            <div className="flex items-start gap-2">
              <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <div>
                <strong>Formula:</strong>
                <div className="font-mono text-[10px] mt-0.5">{PRODUKTIVITAS_FORMULA[selected.kategori]}</div>
              </div>
            </div>
          </div>
        )}

        {/* Parameter */}
        <div className="border rounded-md p-4 space-y-3 bg-white">
          <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
            Parameter Produktivitas
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {fieldConfig.map((f) => {
              if (f.showFor && selected && !f.showFor.includes(selected.kategori)) return null;
              const limits = PRODUKTIVITAS_LIMITS[f.key as keyof typeof PRODUKTIVITAS_LIMITS];
              const value = effectiveInput[f.key] as number | undefined;
              return (
                <div key={f.key}>
                  <label className="block text-[11px] font-medium mb-1 text-gray-600">
                    {f.label}
                  </label>
                  <input
                    type="number"
                    step={f.step}
                    min={limits?.min}
                    max={limits?.max}
                    value={value ?? 0}
                    onChange={(e) => update(f.key, Number(e.target.value) || 0)}
                    className="w-full h-9 rounded-md border border-gray-300 bg-white px-3 text-sm font-mono text-right"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="outline" size="sm" onClick={resetToDefault}>
              Reset ke Default
            </Button>
          </div>

          {errors.length > 0 && (
            <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-[11px] text-red-900">
              {errors.join('; ')}
            </div>
          )}
        </div>
      </div>

      {/* Kolom kanan: Hasil */}
      <div className="space-y-4">
        <div className="border rounded-md p-4 bg-gradient-to-br from-emerald-50 to-blue-50">
          <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
            Hasil Produktivitas
          </div>

          <div className="space-y-3">
            <div>
              <div className="text-[10px] text-gray-600 uppercase">Q Final</div>
              <div className="text-3xl font-bold text-blue-700 font-mono">
                {fmtNum(result.q_final)}
              </div>
              <div className="text-xs text-gray-500">{result.satuan}</div>
            </div>

            <div className="border-t border-blue-200 pt-3 space-y-2 text-xs">
              <Row label="q per siklus" value={fmtNum(result.q_per_siklus) + ' m3'} />
              <Row label="Q loose" value={fmtNum(result.q_loose_per_jam) + ' m3/jam'} />
              <Row label="Q compacted" value={fmtNum(result.q_compacted_per_jam) + ' m3/jam'} />
            </div>
          </div>
        </div>

        {/* Preview AHSP */}
        {onPreviewAHSP && (
          <div className="border rounded-md p-4 bg-white">
            <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
              Generate AHSP A.3
            </div>
            <p className="text-[11px] text-gray-600 mb-3">
              Buat AHSP working copy dari hasil produktivitas ini. Coefficient alat = 1/Q jam per m3.
            </p>
            <Button
              type="button"
              onClick={handlePreviewAHSP}
              disabled={isPreviewing || errors.length > 0}
              className="w-full"
            >
              {isPreviewing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <FileText className="h-4 w-4 mr-2" />
              )}
              Preview AHSP
            </Button>
          </div>
        )}

        {/* Info Alat */}
        {selected && (
          <div className="border rounded-md p-3 bg-gray-50 text-[11px] space-y-1">
            <div className="font-semibold text-gray-700">{selected.nama}</div>
            {selected.deskripsi && <div className="text-gray-500">{selected.deskripsi}</div>}
            <div className="flex items-center gap-2 pt-1">
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5">
                {selected.kategori}
              </Badge>
              {selected.hsd_id && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 border-emerald-300 text-emerald-700">
                  Linked HSD
                </Badge>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-600">{label}</span>
      <span className="font-mono font-semibold">{value}</span>
    </div>
  );
}