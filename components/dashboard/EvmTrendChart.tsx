'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
  type ChartData,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { AlertCircle, Info } from 'lucide-react';
import type { EvmTrendData } from '@/app/actions/dashboard';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface EvmTrendChartProps {
  data: EvmTrendData;
}

export function EvmTrendChart({ data }: EvmTrendChartProps) {
  const showCpi = data.cpi_valid;

  const datasets: any[] = [
    {
      label: 'SPI',
      data: data.spi,
      borderColor: 'rgb(59, 130, 246)',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      borderWidth: 2,
      pointRadius: 3,
      pointHoverRadius: 5,
      tension: 0.3,
      fill: false,
    },
  ];

  if (showCpi) {
    datasets.push({
      label: 'CPI',
      data: data.cpi,
      borderColor: 'rgb(245, 158, 11)',
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      borderWidth: 2,
      pointRadius: 3,
      pointHoverRadius: 5,
      tension: 0.3,
      fill: false,
      spanGaps: false,
    });
  }

  const chartData: ChartData<'line'> = {
    labels: data.labels,
    datasets,
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: { boxWidth: 10, boxHeight: 10, font: { size: 10 } },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const v = ctx.raw;
            if (v === null || v === undefined) return ctx.dataset.label + ': —';
            return ctx.dataset.label + ': ' + Number(v).toFixed(3);
          },
        },
      },
    },
    scales: {
      y: {
        suggestedMin: 0.8,
        suggestedMax: 1.2,
        ticks: { font: { size: 10 }, callback: (v) => Number(v).toFixed(2) },
        grid: { color: 'rgba(0,0,0,0.05)' },
      },
      x: {
        ticks: { font: { size: 10 } },
        grid: { display: false },
      },
    },
  };

  return (
    <div className="space-y-2">
      <div className="h-44">
        <Line data={chartData} options={options} />
      </div>

      {!showCpi && (
        <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-2 text-[11px]">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
          <div className="text-amber-900">
            <div className="font-medium">CPI belum dapat dihitung</div>
            <div className="text-amber-700">
              {reasonLabel(data.cpi_reason, data.ac_ratio)}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between border-t pt-2 text-xs">
        <div>
          <span className="text-muted-foreground">SPI </span>
          <span className={'font-semibold ' + spiColor(data.current_spi)}>
            {data.current_spi.toFixed(3)}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">CPI </span>
          {showCpi && data.current_cpi !== null ? (
            <span
              className={'font-semibold ' + spiColor(data.current_cpi)}
              title={
                data.cpi_reason === 'outlier'
                  ? 'Nilai di luar rentang wajar -- cek input actual cost'
                  : 'Cost Performance Index'
              }
            >
              {data.current_cpi.toFixed(3)}
              {data.cpi_reason === 'outlier' && (
                <AlertCircle className="ml-1 inline h-3 w-3 text-amber-500" />
              )}
            </span>
          ) : (
            <span className="font-semibold text-muted-foreground">—</span>
          )}
        </div>
        <QualityBadge data={data} />
      </div>
    </div>
  );
}

function QualityBadge({ data }: { data: EvmTrendData }) {
  if (data.source === 'estimate') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] italic text-muted-foreground">
        <Info className="h-3 w-3" />
        estimasi sementara
      </span>
    );
  }
  if (data.data_quality === 'ok') {
    return (
      <span className="text-[10px] text-emerald-600" title="Data snapshot historis >= 3 bulan">
        data lengkap
      </span>
    );
  }
  if (data.data_quality === 'partial') {
    return (
      <span className="text-[10px] text-amber-600" title="Snapshot < 3 bulan, akurasi meningkat seiring waktu">
        data parsial
      </span>
    );
  }
  return (
    <span className="text-[10px] text-muted-foreground">data belum lengkap</span>
  );
}

function reasonLabel(reason: string | null, acRatio: number): string {
  const pct = (acRatio * 100).toFixed(1);
  switch (reason) {
    case 'no_actual_cost':
      return 'Actual cost belum diinput sama sekali. Isi biaya realisasi di Task Sheet.';
    case 'no_earned_value':
      return 'Belum ada progress pekerjaan. Update progress % task terlebih dahulu.';
    case 'insufficient_actual_cost':
      return (
        'Actual cost baru ' + pct + '% dari nilai progress. Minimal 20% agar CPI akurat. ' +
        'Lengkapi input actual cost di Task Sheet.'
      );
    case 'no_data':
    default:
      return 'Belum cukup data untuk menghitung CPI.';
  }
}

function spiColor(v: number): string {
  if (v >= 0.95 && v <= 1.05) return 'text-emerald-600';
  if (v >= 0.85) return 'text-amber-600';
  return 'text-red-600';
}