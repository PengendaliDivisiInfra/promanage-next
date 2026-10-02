'use client';

import { useState, useEffect } from 'react';
import { getCurrentUserEVMMetrics } from '@/app/actions/evm';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ExportButton } from '@/components/shared/ExportButton';
import { TrendingUp, TrendingDown, DollarSign, Calendar, Activity, Target } from 'lucide-react';

export default function EVMPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const result = await getCurrentUserEVMMetrics();
      setMetrics(result);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-6">Memuat data EVM...</div>;
  if (!metrics) return <div className="p-6">Data tidak ditemukan. Pastikan Anda sudah memiliki proyek.</div>;

  const formatCurrency = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  const formatIndex = (val: number) => val.toFixed(2);

  const exportData = [
    { Metrik: 'Budget (BAC)', Nilai: formatCurrency(metrics.bac) },
    { Metrik: 'Planned Value (PV)', Nilai: formatCurrency(metrics.pv) },
    { Metrik: 'Earned Value (EV)', Nilai: formatCurrency(metrics.ev) },
    { Metrik: 'Actual Cost (AC)', Nilai: formatCurrency(metrics.ac) },
    { Metrik: 'SPI', Nilai: formatIndex(metrics.spi) },
    { Metrik: 'CPI', Nilai: formatIndex(metrics.cpi) },
    { Metrik: 'EAC', Nilai: formatCurrency(metrics.eac) },
    { Metrik: 'VAC', Nilai: formatCurrency(metrics.vac) },
    { Metrik: 'Status', Nilai: metrics.status },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <PageHeader title="EVM Dashboard" description={`Analisis Kinerja Proyek: ${metrics.projectName}`} />
        <ExportButton data={exportData} filename="EVM-Report" title="Laporan EVM Proyek" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardHeader><CardTitle>Budget (BAC)</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{formatCurrency(metrics.bac)}</div></CardContent></Card>
        <Card><CardHeader><CardTitle>Planned Value (PV)</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{formatCurrency(metrics.pv)}</div></CardContent></Card>
        <Card><CardHeader><CardTitle>Earned Value (EV)</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{formatCurrency(metrics.ev)}</div></CardContent></Card>
        <Card><CardHeader><CardTitle>Actual Cost (AC)</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{formatCurrency(metrics.ac)}</div></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardHeader><CardTitle>SPI</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{formatIndex(metrics.spi)}</div></CardContent></Card>
        <Card><CardHeader><CardTitle>CPI</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{formatIndex(metrics.cpi)}</div></CardContent></Card>
        <Card><CardHeader><CardTitle>EAC</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{formatCurrency(metrics.eac)}</div></CardContent></Card>
        <Card><CardHeader><CardTitle>Status Proyek</CardTitle></CardHeader><CardContent><div className={`text-lg font-bold ${metrics.status === 'On Track' || metrics.status === 'Under Budget' || metrics.status === 'Ahead of Schedule' ? 'text-green-600' : 'text-red-600'}`}>{metrics.status}</div></CardContent></Card>
      </div>
    </div>
  );
}