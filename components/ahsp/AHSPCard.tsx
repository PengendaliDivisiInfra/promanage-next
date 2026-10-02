'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronRight, Trash2, Layers, AlertTriangle, ShieldAlert } from 'lucide-react';
import { deleteAHSP } from '@/app/actions/ahsp';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { AHSPComponentsManager } from './AHSPComponentsManager';
import type { AHSPWithComponents } from '@/lib/ahsp/types';
import { MAX_OVERHEAD_PCT, MAX_SMKK_PCT } from '@/lib/ahsp/types';

interface AHSPCardProps {
  ahsp: AHSPWithComponents;
  hsdList: any[];
}

export function AHSPCard({ ahsp, hsdList }: AHSPCardProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0);

  const handleDelete = async () => {
    if (!confirm(`Hapus AHSP "${ahsp.ahsp_code}"? Komponennya juga akan terhapus.`)) return;
    setIsDeleting(true);
    const result = await deleteAHSP(ahsp.id);
    setIsDeleting(false);
    if (result.ok) {
      toast.success('AHSP dihapus');
      router.refresh();
    } else {
      toast.error(result.error || 'Gagal menghapus');
    }
  };

  const deviationColor = (ahsp.deviation_pct || 0) > 0
    ? 'text-red-600 bg-red-50'
    : (ahsp.deviation_pct || 0) < 0
    ? 'text-green-600 bg-green-50'
    : 'text-gray-600 bg-gray-50';

  const overheadOver = (ahsp.overhead_pct || 0) > MAX_OVERHEAD_PCT;
  const smkkOver = (ahsp.smkk_pct || 0) > MAX_SMKK_PCT;
  const notCompliant = overheadOver || smkkOver;

  return (
    <div className={cn(
      'bg-white border rounded-lg shadow-sm overflow-hidden',
      notCompliant && 'border-red-300 ring-1 ring-red-200'
    )}>
      {/* Header */}
      <div
        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50"
        onClick={() => setExpanded(!expanded)}
      >
        <button className="text-gray-500 hover:text-gray-700">
          {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-semibold">
              {ahsp.ahsp_code}
            </span>
            <span className="font-semibold text-sm truncate">{ahsp.description}</span>
            <span className="text-xs text-gray-500">({ahsp.unit})</span>
            {ahsp.sda_category && (
              <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">
                {ahsp.sda_category}
              </span>
            )}
            {notCompliant && (
              <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-5 gap-1">
                <ShieldAlert className="h-3 w-3" />
                Tidak Patuh
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-500">
            <span><Layers className="inline h-3 w-3 mr-1" />{ahsp.components?.length || 0} komponen</span>
            <span className={cn(overheadOver && 'text-red-600 font-semibold')}>
              Overhead: {ahsp.overhead_pct}%
              {overheadOver && <AlertTriangle className="inline h-3 w-3 ml-1" />}
            </span>
            {ahsp.smkk_pct && Number(ahsp.smkk_pct) > 0 && (
              <span className={cn(smkkOver && 'text-red-600 font-semibold')}>
                SMKK: {ahsp.smkk_pct}%
                {smkkOver && <AlertTriangle className="inline h-3 w-3 ml-1" />}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 text-right">
          <div>
            <div className="text-[10px] text-gray-500 uppercase">HSP Base</div>
            <div className="font-mono text-sm font-semibold">{formatCurrency(ahsp.grand_total_base)}</div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 uppercase">HSP Aktual</div>
            <div className="font-mono text-sm font-semibold text-blue-700">{formatCurrency(ahsp.grand_total_actual)}</div>
          </div>
          <div className={cn('rounded px-2 py-1 text-xs font-semibold min-w-[70px] text-center', deviationColor)}>
            {(ahsp.deviation_pct || 0) > 0 ? '+' : ''}{(ahsp.deviation_pct || 0).toFixed(1)}%
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => { e.stopPropagation(); handleDelete(); }}
            disabled={isDeleting}
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="border-t bg-gray-50/50 p-4">
          <AHSPComponentsManager
            ahspId={ahsp.id}
            components={ahsp.components || []}
            hsdList={hsdList}
            overheadPct={ahsp.overhead_pct || 10}
            isNormative={(ahsp as any).is_normative}
            onUpdate={() => router.refresh()}
          />

          {/* Summary Footer */}
          {ahsp.components && ahsp.components.length > 0 && (
            <div className="mt-4 bg-white border rounded-md p-3 text-xs">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <div className="text-gray-500">Biaya Langsung (D)</div>
                  <div className="font-mono font-semibold">{formatCurrency(ahsp.base_hsp)}</div>
                </div>
                <div>
                  <div className="text-gray-500">Overhead ({ahsp.overhead_pct}%)</div>
                  <div className="font-mono font-semibold">{formatCurrency(ahsp.overhead_base)}</div>
                </div>
                <div>
                  <div className="text-gray-500">SMKK ({ahsp.smkk_pct || 0}%)</div>
                  <div className="font-mono font-semibold">{formatCurrency(ahsp.smkk_base)}</div>
                </div>
                <div className="border-l pl-3">
                  <div className="text-blue-600">Grand Total Base</div>
                  <div className="font-mono font-bold text-blue-700">{formatCurrency(ahsp.grand_total_base)}</div>
                </div>
                <div className="border-l pl-3">
                  <div className="text-blue-600">Grand Total Aktual</div>
                  <div className="font-mono font-bold text-blue-700">{formatCurrency(ahsp.grand_total_actual)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}