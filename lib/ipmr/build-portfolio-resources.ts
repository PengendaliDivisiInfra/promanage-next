import { createAdminClient } from '@/lib/supabase/admin';
import type {
  PortfolioResourceData,
  ResourceFamilyRow,
  PortfolioResourceWeek,
} from './types-portfolio-resources';

function startOfWeek(d: Date): Date {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  return date;
}

function addDays(d: Date, n: number): Date {
  const date = new Date(d);
  date.setDate(date.getDate() + n);
  return date;
}

function fmtISO(d: Date): string {
  return d.toISOString().split('T')[0];
}

function weekLabel(d: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return String(d.getDate()).padStart(2, '0') + ' ' + months[d.getMonth()];
}

function normalizeFamily(name: string): string {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9 ]/g, '');
}

function categorizeFamily(cat: string | null): 'upah' | 'bahan' | 'alat' | 'other' {
  if (!cat) return 'other';
  const c = cat.toLowerCase();
  if (c === 'upah' || c === 'labor') return 'upah';
  if (c === 'bahan' || c === 'material') return 'bahan';
  if (c === 'alat' || c === 'equipment') return 'alat';
  return 'other';
}

export async function buildPortfolioResources(
  projectIds: string[]
): Promise<PortfolioResourceData | null> {
  try {
    const empty: PortfolioResourceData = {
      generated_at: new Date().toISOString(),
      period_label: new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
      weeks: [],
      families: [],
      by_category: {
        upah: { family_count: 0, total_units: 0, total_cost: 0 },
        bahan: { family_count: 0, total_units: 0, total_cost: 0 },
        alat: { family_count: 0, total_units: 0, total_cost: 0 },
        other: { family_count: 0, total_units: 0, total_cost: 0 },
      },
      top_overlap: [],
    };

    if (!projectIds || projectIds.length === 0) return empty;

    const admin = createAdminClient();

    // 1. Fetch resources
    const { data: resources } = await (admin.from('resources') as any)
      .select('id, project_id, name, category, unit, std_rate, is_active')
      .in('project_id', projectIds)
      .eq('is_active', true);

    if (!resources || resources.length === 0) return empty;
    const resourceMap = new Map<string, any>();
    (resources as any[]).forEach((r) => resourceMap.set(r.id, r));

    // 2. Fetch tasks (untuk time-range)
    const { data: tasks } = await (admin.from('tasks') as any)
      .select('id, project_id, start_date, finish_date, duration_days')
      .in('project_id', projectIds)
      .not('start_date', 'is', null)
      .not('finish_date', 'is', null);

    if (!tasks || tasks.length === 0) return empty;
    const taskMap = new Map<string, any>();
    (tasks as any[]).forEach((t) => taskMap.set(t.id, t));

    // 3. Fetch assignments
    const taskIds = (tasks as any[]).map((t) => t.id);
    const { data: assigns } = await (admin.from('assignments') as any)
      .select('id, task_id, resource_id, units')
      .in('task_id', taskIds);

    if (!assigns || assigns.length === 0) return empty;

    // 4. Build weeks
    const starts = (tasks as any[]).map((t) => new Date(t.start_date));
    const finishes = (tasks as any[]).map((t) => new Date(t.finish_date));
    const minDate = new Date(Math.min(...starts.map((d: Date) => d.getTime())));
    const maxDate = new Date(Math.max(...finishes.map((d: Date) => d.getTime())));

    const weekStart = startOfWeek(minDate);
    const weekEnd = startOfWeek(maxDate);

    const weeks: (PortfolioResourceWeek & { start: Date })[] = [];
    let cur = new Date(weekStart);
    let safety = 0;
    while (cur <= weekEnd && safety < 200) {
      weeks.push({
        week_start: fmtISO(cur),
        week_label: weekLabel(cur),
        start: new Date(cur),
      });
      cur = addDays(cur, 7);
      safety++;
    }

    // 5. Aggregate per family
    const familyMap = new Map<string, {
      family_key: string;
      family_name: string;
      category: string;
      unit: string | null;
      weekly: number[];
      total_units: number;
      total_cost: number;
      projectSet: Set<string>;
      assignment_count: number;
    }>();

    assigns.forEach((a: any) => {
      const r = resourceMap.get(a.resource_id);
      if (!r) return;
      const t = taskMap.get(a.task_id);
      if (!t) return;

      const normName = normalizeFamily(r.name);
      const cat = r.category || 'other';
      const familyKey = cat + '::' + normName;

      let entry = familyMap.get(familyKey);
      if (!entry) {
        entry = {
          family_key: familyKey,
          family_name: r.name,
          category: cat,
          unit: r.unit || null,
          weekly: new Array(weeks.length).fill(0),
          total_units: 0,
          total_cost: 0,
          projectSet: new Set<string>(),
          assignment_count: 0,
        };
        familyMap.set(familyKey, entry);
      }

      const units = Number(a.units) || 0;
      const rate = Number(r.std_rate) || 0;
      entry.total_units += units;
      entry.total_cost += units * rate;
      entry.assignment_count += 1;
      entry.projectSet.add(r.project_id);

      // Distribute across weeks
      const tStart = new Date(t.start_date);
      const tFinish = new Date(t.finish_date);
      const durationDays = Math.max(1, Number(t.duration_days) || 1);
      const unitsPerDay = units / durationDays;

      weeks.forEach((w, wIdx) => {
        const wEnd = addDays(w.start, 6);
        const overlapStart = tStart > w.start ? tStart : w.start;
        const overlapEnd = tFinish < wEnd ? tFinish : wEnd;
        if (overlapEnd >= overlapStart) {
          const days = Math.round((overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 60 * 60 * 24)) + 1;
          if (days > 0) {
            entry!.weekly[wIdx] += unitsPerDay * days;
          }
        }
      });
    });

    // 6. Build families array
    const families: ResourceFamilyRow[] = Array.from(familyMap.values())
      .map((f) => {
        let peakIdx = 0;
        let peakVal = 0;
        f.weekly.forEach((v, i) => {
          if (v > peakVal) { peakVal = v; peakIdx = i; }
        });
        return {
          family_key: f.family_key,
          family_name: f.family_name,
          category: f.category,
          unit: f.unit,
          total_units: Math.round(f.total_units * 100) / 100,
          total_cost: f.total_cost,
          project_count: f.projectSet.size,
          projects: Array.from(f.projectSet),
          weekly: f.weekly.map((v) => Math.round(v * 100) / 100),
          peak_week_idx: peakIdx,
          peak_units: Math.round(peakVal * 100) / 100,
          assignment_count: f.assignment_count,
        };
      })
      .sort((a, b) => b.total_units - a.total_units);

    // 7. By category
    const byCat = {
      upah: { family_count: 0, total_units: 0, total_cost: 0 },
      bahan: { family_count: 0, total_units: 0, total_cost: 0 },
      alat: { family_count: 0, total_units: 0, total_cost: 0 },
      other: { family_count: 0, total_units: 0, total_cost: 0 },
    };
    families.forEach((f) => {
      const key = categorizeFamily(f.category);
      byCat[key].family_count += 1;
      byCat[key].total_units += f.total_units;
      byCat[key].total_cost += f.total_cost;
    });

    // 8. Top overlap: family yang muncul di 2+ project
    const topOverlap = families
      .filter((f) => f.project_count >= 2)
      .sort((a, b) => {
        if (b.project_count !== a.project_count) return b.project_count - a.project_count;
        return b.total_units - a.total_units;
      })
      .slice(0, 10);

    return {
      generated_at: new Date().toISOString(),
      period_label: new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
      weeks: weeks.map((w) => ({ week_start: w.week_start, week_label: w.week_label })),
      families,
      by_category: byCat,
      top_overlap: topOverlap,
    };
  } catch (err) {
    console.error('[buildPortfolioResources]', err);
    return null;
  }
}