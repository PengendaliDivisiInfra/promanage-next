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
import type { EvmTrendData } from '@/app/actions/dashboard';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface EvmTrendChartProps {
  data: EvmTrendData;
}

export function EvmTrendChart({ data }: EvmTrendChartProps) {
  const chartData: ChartData<'line'> = {
    labels: data.labels,
    datasets: [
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
      {
        label: 'CPI',
        data: data.cpi,
        borderColor: 'rgb(245, 158, 11)',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        tension: 0.3,
        fill: false,
      },
    ],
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
          label: (ctx) => ctx.dataset.label + ': ' + Number(ctx.raw).toFixed(3),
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
      <div className="flex items-center justify-between border-t pt-2 text-xs">
        <div>
          <span className="text-muted-foreground">SPI </span>
          <span className={'font-semibold ' + spiColor(data.current_spi)}>
            {data.current_spi.toFixed(3)}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">CPI </span>
          {data.cpi_valid ? (
            <span
              className={'font-semibold ' + spiColor(data.current_cpi)}
              title="Cost Performance Index -- nilai > 1 berarti di bawah anggaran"
            >
              {data.current_cpi.toFixed(3)}
            </span>
          ) : (
            <span
              className="font-semibold text-muted-foreground"
              title="Actual cost belum cukup untuk menghitung CPI yang akurat"
            >
              —
            </span>
          )}
        </div>
        {data.is_estimated && (
          <span className="text-[10px] italic text-muted-foreground">estimasi tren</span>
        )}
      </div>
    </div>
  );
}

function spiColor(v: number): string {
  if (v >= 0.95 && v <= 1.05) return 'text-emerald-600';
  if (v >= 0.85) return 'text-amber-600';
  return 'text-red-600';
}