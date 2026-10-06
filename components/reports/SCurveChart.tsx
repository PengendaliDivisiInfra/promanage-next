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
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { SCurveData } from '@/app/actions/analytics';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface SCurveChartProps {
  data: SCurveData;
}

export function SCurveChart({ data }: SCurveChartProps) {
  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: 'Planned Value (PV)',
        data: data.pv,
        borderColor: '#2563EB', // Biru safir
        backgroundColor: 'rgba(37, 99, 235, 0.08)',
        fill: true,
        tension: 0.35,
        borderWidth: 2.5,
        pointRadius: 0,
        pointHoverRadius: 5,
      },
      {
        label: 'Earned Value (EV)',
        data: data.ev,
        borderColor: '#10B981', // Hijau zamrud
        backgroundColor: 'rgba(16, 185, 129, 0.08)',
        fill: true,
        tension: 0.35,
        borderWidth: 2.5,
        pointRadius: 0,
        pointHoverRadius: 5,
      },
      {
        label: 'Actual Cost (AC)',
        data: data.ac,
        borderColor: '#E11D48', // Rose
        backgroundColor: 'rgba(225, 29, 72, 0.08)',
        fill: true,
        tension: 0.35,
        borderWidth: 2.5,
        pointRadius: 0,
        pointHoverRadius: 5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Kurva S - Perbandingan PV, EV, dan AC',
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                maximumFractionDigits: 0,
              }).format(context.parsed.y);
            }
            return label;
          },
        },
      },
    },
    scales: {
      y: {
        ticks: {
          callback: function (value: any) {
            return new Intl.NumberFormat('id-ID', {
              notation: 'compact',
              compactDisplay: 'short',
            }).format(value);
          },
        },
      },
    },
  };

  if (data.labels.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500 border rounded-lg">
        Belum ada data yang cukup untuk menampilkan Kurva S.
      </div>
    );
  }

  return (
    <div className="h-[500px] w-full">
      <Line data={chartData} options={options} />
    </div>
  );
}