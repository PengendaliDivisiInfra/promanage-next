// EVM (Earned Value Management) untuk Tracking
// Referensi: PMBOK + materi klien (logika bobot volume x unit_price)

export type EvmTaskInput = {
  id: string;
  volume: number | null;
  unit_price: number | null;
  duration_days: number;
  progress_pct: number;
  is_summary: boolean;
  start_date: string | null;
  finish_date: string | null;
};

export type EvmTaskOutput = {
  id: string;
  weight: number;
  expected_pct: number;
  pv: number;
  ev: number;
  sv: number;
  cost_value: number;
  included_in_evm: boolean;
  reason_excluded: string | null;
};

export type EvmProjectSummary = {
  pv_total: number;
  ev_total: number;
  sv_total: number;
  spi: number | null;
  weight_total: number;
  tasks_counted: number;
  tasks_excluded: number;
  elapsed_pct: number;
};

export type DecisionQuadrant = 'healthy' | 'critical' | 'inefficient' | 'caution';

export type DecisionResult = {
  quadrant: DecisionQuadrant;
  label: string;
  description: string;
  action: string;
  color: string;
};

function computeExpectedPct(
  start: Date | null,
  finish: Date | null,
  today: Date,
): number {
  if (!start || !finish) return 0;
  const totalMs = finish.getTime() - start.getTime();
  if (totalMs <= 0) return 0;
  const total = Math.round(totalMs / 86400000) + 1;
  const elapsed = Math.round((today.getTime() - start.getTime()) / 86400000) + 1;
  return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
}

export function calculateEvm(
  tasks: EvmTaskInput[],
  today: Date = new Date(),
): {
  per_task: Map<string, EvmTaskOutput>;
  summary: EvmProjectSummary;
} {
  const todayStart = new Date(today);
  todayStart.setHours(0, 0, 0, 0);

  const enriched = tasks.map((t) => {
    const volume = Number(t.volume) || 0;
    const unitPrice = Number(t.unit_price) || 0;
    return {
      ...t,
      cost_value: volume * unitPrice,
    };
  });

  const totalCostValue = enriched
    .filter((t) => !t.is_summary && t.cost_value > 0)
    .reduce((s, t) => s + t.cost_value, 0);

  const perTask = new Map<string, EvmTaskOutput>();
  let pvTotal = 0;
  let evTotal = 0;
  let weightTotal = 0;
  let tasksCounted = 0;
  let tasksExcluded = 0;

  for (const t of enriched) {
    let reason: string | null = null;
    let included = true;

    if (t.is_summary) {
      reason = 'Summary task (excluded dari EVM)';
      included = false;
    } else if (t.cost_value <= 0) {
      reason = 'Cost = 0 (volume atau unit_price kosong)';
      included = false;
    } else if (totalCostValue <= 0) {
      reason = 'Total proyek = 0';
      included = false;
    }

    const weight =
      included && totalCostValue > 0
        ? (t.cost_value / totalCostValue) * 100
        : 0;

    const expectedPct = computeExpectedPct(
      t.start_date ? new Date(t.start_date) : null,
      t.finish_date ? new Date(t.finish_date) : null,
      todayStart,
    );
    const progressPct = Number(t.progress_pct) || 0;

    const pv = included ? (weight * expectedPct) / 100 : 0;
    const ev = included ? (weight * progressPct) / 100 : 0;

    perTask.set(t.id, {
      id: t.id,
      weight,
      expected_pct: expectedPct,
      pv,
      ev,
      sv: ev - pv,
      cost_value: t.cost_value,
      included_in_evm: included,
      reason_excluded: reason,
    });

    if (included) {
      pvTotal += pv;
      evTotal += ev;
      weightTotal += weight;
      tasksCounted += 1;
    } else {
      tasksExcluded += 1;
    }
  }

  const spi = pvTotal > 0 ? evTotal / pvTotal : null;

  const starts = enriched
    .filter((t) => t.start_date)
    .map((t) => new Date(t.start_date as string).getTime());
  const finishes = enriched
    .filter((t) => t.finish_date)
    .map((t) => new Date(t.finish_date as string).getTime());

  const elapsedPct =
    starts.length > 0 && finishes.length > 0
      ? computeExpectedPct(
          new Date(Math.min(...starts)),
          new Date(Math.max(...finishes)),
          todayStart,
        )
      : 0;

  return {
    per_task: perTask,
    summary: {
      pv_total: pvTotal,
      ev_total: evTotal,
      sv_total: evTotal - pvTotal,
      spi,
      weight_total: weightTotal,
      tasks_counted: tasksCounted,
      tasks_excluded: tasksExcluded,
      elapsed_pct: elapsedPct,
    },
  };
}

export function getDecisionQuadrant(summary: EvmProjectSummary): DecisionResult {
  const { sv_total, spi, elapsed_pct } = summary;

  if (spi !== null && spi >= 1.0 && Math.abs(sv_total) < 5) {
    return {
      quadrant: 'healthy',
      label: 'SEHAT',
      description: 'EV >= PV dan durasi sesuai. Volume selesai sesuai atau lebih cepat dari jadwal.',
      action: 'Lanjutkan rencana. Tidak perlu intervensi.',
      color: 'emerald',
    };
  }

  if (spi !== null && spi < 1.0 && elapsed_pct > 50) {
    return {
      quadrant: 'critical',
      label: 'KRITIS',
      description: 'EV < PV dan durasi terpakai > 50%. Waktu terus berjalan tapi volume tertinggal.',
      action: 'Lembur / tambah pekerja. Review bottleneck resource.',
      color: 'red',
    };
  }

  if (spi !== null && Math.abs(sv_total) < 5 && elapsed_pct > 90) {
    return {
      quadrant: 'inefficient',
      label: 'IN-EFISIEN',
      description: 'EV = PV tapi durasi hampir habis. Output volume terlalu mahal.',
      action: 'Audit cost. Cek produktivitas alat & material waste.',
      color: 'amber',
    };
  }

  return {
    quadrant: 'caution',
    label: 'HATI-HATI',
    description: 'EV < PV dengan cost masih terkendali. Produktivitas turun.',
    action: 'Monitor mingguan. Cek produktivitas tenaga & alat.',
    color: 'yellow',
  };
}