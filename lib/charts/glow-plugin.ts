import type { Chart, Plugin } from 'chart.js';

/**
 * PM_GLOW_PLUGIN_V1
 * Memberi efek pendaran neon pada garis chart.
 * Dataset dengan borderColor cyan -> glow cyan, dsb.
 *
 * Cara pakai di komponen chart:
 *   import { pmGlowPlugin } from '@/lib/charts/glow-plugin';
 *   <Line data={data} options={options} plugins={[pmGlowPlugin]} />
 */
export const pmGlowPlugin: Plugin<'line'> = {
  id: 'pmGlow',
  beforeDatasetsDraw(chart: Chart) {
    const ctx = chart.ctx;
    const borderColors = chart.data.datasets.map(
      (ds) => (ds.borderColor as string) || 'transparent'
    );

    // Simpan state
    (chart as any).$pmGlowState = {
      shadowColor: ctx.shadowColor,
      shadowBlur: ctx.shadowBlur,
    };

    // Ambil warna border dataset pertama yang aktif
    const activeBorder = borderColors.find((c) => c && c !== 'transparent');
    if (activeBorder) {
      ctx.shadowColor = activeBorder;
      ctx.shadowBlur = 14;
    }
  },
  afterDatasetsDraw(chart: Chart) {
    const ctx = chart.ctx;
    const prev = (chart as any).$pmGlowState;
    if (prev) {
      ctx.shadowColor = prev.shadowColor;
      ctx.shadowBlur = prev.shadowBlur;
    }
  },
};