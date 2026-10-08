import { createAdminClient } from '@/lib/supabase/admin';
import type {
  PortfolioLiquidityData,
  LiquidityMonth,
  LiquidityProjectBreakdown,
} from './types-portfolio-liquidity';

function monthKey(d: Date): string {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

function monthLabel(key: string): string {
  const parts = key.split('-');
  const y = parts[0];
  const m = parts[1];
  const idx = Number(m) - 1;
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return (names[idx] || m) + ' ' + y;
}

function monthRange(start: Date, end: Date): string[] {
  const keys: string[] = [];
  const cur = new Date(start.getFullYear(), start.getMonth(), 1);
  const endMonth = new Date(end.getFullYear(), end.getMonth(), 1);
  let safety = 0;
  while (cur <= endMonth && safety < 60) {
    keys.push(monthKey(cur));
    cur.setMonth(cur.getMonth() + 1);
    safety++;
  }
  return keys;
}

interface ProjectLite {
  id: string;
  name: string;
  code: string | null;
}

export async function buildPortfolioLiquidity(
  projectIds: string[]
): Promise<PortfolioLiquidityData | null> {
  try {
    const empty: PortfolioLiquidityData = {
      generated_at: new Date().toISOString(),
      period_label: new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
      months: [],
      current_month_key: monthKey(new Date()),
      projects: [],
      totals: {
        total_planned: 0,
        total_actual: 0,
        total_forecast: 0,
        peak_month_key: '',
        peak_month_value: 0,
        avg_monthly: 0,
      },
    };

    if (!projectIds || projectIds.length === 0) return empty;

    const admin = createAdminClient();

    // 1. Projects
    const { data: projects } = await (admin.from('projects') as any)
      .select('id, name, code')
      .in('id', projectIds);

    if (!projects || projects.length === 0) return empty;
    const projectMap = new Map<string, ProjectLite>();
    (projects as ProjectLite[]).forEach((p) => projectMap.set(p.id, p));

    // 2. Tasks
    const { data: tasks } = await (admin.from('tasks') as any)
      .select('project_id, cost, actual_cost, start_date, finish_date, duration_days, is_summary')
      .in('project_id', projectIds)
      .eq('is_summary', false);

    if (!tasks || tasks.length === 0) return empty;

    // 3. Determine range: min start_date to max finish_date + extension 3 bulan ke depan
    const validTasks = (tasks as any[]).filter((t) => t.start_date);
    if (validTasks.length === 0) return empty;

    const starts = validTasks.map((t) => new Date(t.start_date).getTime());
    const finishes = validTasks
      .filter((t) => t.finish_date)
      .map((t) => new Date(t.finish_date).getTime());

    const minDate = new Date(Math.min(...starts));
    const maxFinishDate = finishes.length > 0 ? new Date(Math.max(...finishes)) : new Date();
    const today = new Date();
    const futureLimit = new Date(today.getFullYear(), today.getMonth() + 6, 1);
    const finalDate = maxFinishDate > futureLimit ? maxFinishDate : futureLimit;

    const monthKeys = monthRange(minDate, finalDate);
    const currentMonthKey = monthKey(today);

    // 4. Distribute planned cost per task ke bulan
    const projectBreakdownMap = new Map<string, {
      project_id: string;
      project_name: string;
      project_code: string;
      bac: number;
      monthly_planned: number[];
      monthly_actual: number[];
    }>();

    projectIds.forEach((pid) => {
      const p = projectMap.get(pid);
      if (!p) return;
      projectBreakdownMap.set(pid, {
        project_id: pid,
        project_name: p.name,
        project_code: p.code || '-',
        bac: 0,
        monthly_planned: new Array(monthKeys.length).fill(0),
        monthly_actual: new Array(monthKeys.length).fill(0),
      });
    });

    validTasks.forEach((t) => {
      const pid = t.project_id;
      const entry = projectBreakdownMap.get(pid);
      if (!entry) return;

      const cost = Number(t.cost) || 0;
      const actual = Number(t.actual_cost) || 0;
      entry.bac += cost;

      const startDate = new Date(t.start_date);
      const finishDate = t.finish_date ? new Date(t.finish_date) : new Date(startDate.getTime() + 30 * 24 * 3600 * 1000);
      const totalDays = Math.max(1, Math.round((finishDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));

      // Distribusi linear: cost per hari
      const costPerDay = cost / totalDays;

      // Distribute ke setiap bulan
      monthKeys.forEach((mk, idx) => {
        const [y, m] = mk.split('-').map(Number);
        const monthStart = new Date(y, m - 1, 1);
        const monthEnd = new Date(y, m, 0, 23, 59, 59);

        const overlapStart = startDate > monthStart ? startDate : monthStart;
        const overlapEnd = finishDate < monthEnd ? finishDate : monthEnd;

        if (overlapEnd >= overlapStart) {
          const days = Math.round((overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 60 * 60 * 24)) + 1;
          if (days > 0) {
            entry.monthly_planned[idx] += costPerDay * days;
          }
        }
      });

      // Actual cash out ke bulan (distribusi proporsional terhadap progress)
      // Simplifikasi: bagi actual_cost secara linear ke task duration
      const progress = Number(t.progress_pct) || 0;
      if (actual > 0 && progress > 0) {
        const actualPerDay = actual / totalDays;
        monthKeys.forEach((mk, idx) => {
          const [y, m] = mk.split('-').map(Number);
          const monthStart = new Date(y, m - 1, 1);
          const monthEnd = new Date(y, m, 0, 23, 59, 59);

          const overlapStart = startDate > monthStart ? startDate : monthStart;
          const overlapEnd = finishDate < monthEnd ? finishDate : monthEnd;

          if (overlapEnd >= overlapStart) {
            const days = Math.round((overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 60 * 60 * 24)) + 1;
            if (days > 0) {
              entry.monthly_actual[idx] += actualPerDay * days;
            }
          }
        });
      }
    });

    const projectBreakdowns: LiquidityProjectBreakdown[] = Array.from(projectBreakdownMap.values())
      .filter((p) => p.bac > 0)
      .sort((a, b) => b.bac - a.bac);

    // 5. Aggregate monthly
    const monthlyPlanned = new Array(monthKeys.length).fill(0);
    const monthlyActual = new Array(monthKeys.length).fill(0);

    projectBreakdowns.forEach((p) => {
      p.monthly_planned.forEach((v, i) => { monthlyPlanned[i] += v; });
      p.monthly_actual.forEach((v, i) => { monthlyActual[i] += v; });
    });

    // 6. Build months array dengan cumulative + forecast
    let cumulativePlanned = 0;
    let cumulativeActual = 0;
    let cumulativeForecast = 0;

    const months: LiquidityMonth[] = monthKeys.map((mk, i) => {
      const isPast = mk < currentMonthKey;
      const isCurrent = mk === currentMonthKey;

      cumulativePlanned += monthlyPlanned[i];
      cumulativeActual += monthlyActual[i];

      // Forecast: kalau bulan lewat pakai actual, kalau bulan ini+depan pakai planned
      const forecast = isPast ? monthlyActual[i] : monthlyPlanned[i];
      cumulativeForecast += forecast;

      return {
        month_key: mk,
        month_label: monthLabel(mk),
        is_past: isPast,
        is_current: isCurrent,
        planned_cash_out: Math.round(monthlyPlanned[i]),
        actual_cash_out: Math.round(monthlyActual[i]),
        forecast_cash_out: Math.round(forecast),
        cumulative_planned: Math.round(cumulativePlanned),
        cumulative_actual: Math.round(cumulativeActual),
        cumulative_forecast: Math.round(cumulativeForecast),
        project_count: projectBreakdowns.filter((p) => p.monthly_planned[i] > 0).length,
      };
    });

    // 7. Totals
    const totalPlanned = monthlyPlanned.reduce((s, v) => s + v, 0);
    const totalActual = monthlyActual.reduce((s, v) => s + v, 0);

    let peakIdx = 0;
    let peakVal = 0;
    monthlyPlanned.forEach((v, i) => {
      if (v > peakVal) { peakVal = v; peakIdx = i; }
    });

    const activeMonths = months.filter((m) => m.planned_cash_out > 0).length;
    const avgMonthly = activeMonths > 0 ? totalPlanned / activeMonths : 0;

    return {
      generated_at: new Date().toISOString(),
      period_label: new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
      months,
      current_month_key: currentMonthKey,
      projects: projectBreakdowns,
      totals: {
        total_planned: Math.round(totalPlanned),
        total_actual: Math.round(totalActual),
        total_forecast: Math.round(cumulativeForecast),
        peak_month_key: months[peakIdx]?.month_key || '',
        peak_month_value: Math.round(peakVal),
        avg_monthly: Math.round(avgMonthly),
      },
    };
  } catch (err) {
    console.error('[buildPortfolioLiquidity]', err);
    return null;
  }
}