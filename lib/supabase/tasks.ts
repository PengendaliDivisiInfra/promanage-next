import { createClient } from './server';

// Fase 7: extend Task dengan field AHSP + Volume + enriched fields dari JOIN
export interface Task {
  id: string;
  project_id: string;
  parent_task_id: string | null;
  task_code: string;
  wbs: string | null;
  outline_level: number | null;
  name: string;
  duration_days: number | null;
  start_date: string | null;
  finish_date: string | null;
  manual_start: string | null;
  manual_finish: string | null;
  schedule_mode: string | null;
  constraint_type: string | null;
  constraint_date: string | null;
  progress_pct: number | null;
  physical_progress_pct: number | null;
  is_summary: boolean | null;
  is_milestone: boolean | null;
  is_critical: boolean | null;
  slack_days: number | null;
  es_days: number | null;
  ef_days: number | null;
  ls_days: number | null;
  lf_days: number | null;
  priority: string | null;
  tags: string[] | null;
  assignee: string | null;
  notes: string | null;
  wbs_description: string | null;
  cost: number | null;
  actual_cost: number | null;
  baseline_start: string | null;
  baseline_finish: string | null;
  baseline_cost: number | null;
  is_active: boolean | null;
  deadline: string | null;
  created_at: string | null;
  updated_at: string | null;
  early_start: number | null;
  early_finish: number | null;
  late_start: number | null;
  late_finish: number | null;
  total_slack: number | null;
  free_slack: number | null;
  dependencies: any | null;
  // Fase 7 — AHSP + Volume
  ahsp_id: string | null;
  volume: number | null;
  volume_unit: string | null;
  unit_converted: any | null;
  resource_exploded_at: string | null;
  // Enriched dari JOIN master_ahsp
  ahsp_code?: string | null;
  ahsp_description?: string | null;
  ahsp_unit?: string | null;
  // Enriched dari assignments (Fase C.2)
  total_cost?: number;
  cost_breakdown?: { upah: number; bahan: number; alat: number };
  has_children?: boolean;
  is_effective_summary?: boolean;
}

export async function getTasksByProject(projectId: string): Promise<Task[]> {
  const supabase: any = await createClient();

  const { data, error } = await supabase
    .from('tasks')
    .select(`
      *,
      ahsp:ahsp_id ( ahsp_code, description, unit )
    `)
    .eq('project_id', projectId)
    .order('wbs', { ascending: true })
    .order('task_code', { ascending: true });

  if (error) {
    console.error('[getTasksByProject]', error.message);
    const { data: fallback } = await supabase
      .from('tasks').select('*')
      .eq('project_id', projectId)
      .order('wbs', { ascending: true })
      .order('task_code', { ascending: true });
    return (fallback || []) as Task[];
  }

  const tasks = (data || []).map((row: any) => ({
    ...row,
    ahsp_code: row.ahsp?.ahsp_code || null,
    ahsp_description: row.ahsp?.description || null,
    ahsp_unit: row.ahsp?.unit || null,
  })) as Task[];

  if (tasks.length === 0) return tasks;

  // ============================================================
  // ENRICH COST — hierarchical rollup (MS Project style)
  // ============================================================
  // Hierarchy:
  //   - Leaf task        = SUM assignments (fallback manual cost)
  //   - Summary task     = SUM semua descendant (recursive)
  //   - Milestone        = leaf dengan durasi 0
  // ============================================================

  // 1. Query assignments untuk semua task
  const taskIds = tasks.map((t) => t.id);
  const { data: assigns } = await supabase
    .from('assignments')
    .select(`
      task_id, units,
      resource:resources (category, std_rate)
    `)
    .in('task_id', taskIds);

  const costMap: Record<string, { total: number; upah: number; bahan: number; alat: number }> = {};
  (assigns || []).forEach((a: any) => {
    const r = a.resource;
    if (!r) return;
    const cost = (Number(a.units) || 0) * (Number(r.std_rate) || 0);
    if (!costMap[a.task_id]) costMap[a.task_id] = { total: 0, upah: 0, bahan: 0, alat: 0 };
    costMap[a.task_id].total += cost;
    if (r.category === 'Upah') costMap[a.task_id].upah += cost;
    else if (r.category === 'Bahan') costMap[a.task_id].bahan += cost;
    else if (r.category === 'Alat') costMap[a.task_id].alat += cost;
  });

  // 2. Build parent -> children map (berdasarkan parent_task_id ATAU WBS prefix)
  const childrenMap: Record<string, string[]> = {};
  const taskById: Record<string, any> = {};
  tasks.forEach((t) => {
    taskById[t.id] = t;
    if (t.parent_task_id) {
      if (!childrenMap[t.parent_task_id]) childrenMap[t.parent_task_id] = [];
      childrenMap[t.parent_task_id].push(t.id);
    }
  });

  // Fallback: kalau parent_task_id kosong, derive dari WBS
  tasks.forEach((t) => {
    if (t.parent_task_id) return;
    if (!t.wbs) return;
    const wbsParts = String(t.wbs).split('.');
    if (wbsParts.length <= 1) return;
    // Cari parent dengan WBS prefix
    const parentWbs = wbsParts.slice(0, -1).join('.');
    const parent = tasks.find((p) => p.wbs === parentWbs);
    if (parent) {
      if (!childrenMap[parent.id]) childrenMap[parent.id] = [];
      if (!childrenMap[parent.id].includes(t.id)) {
        childrenMap[parent.id].push(t.id);
      }
    }
  });

  // 3. Leaf cost (dari assignments, fallback manual)
  const leafCost: Record<string, { total: number; upah: number; bahan: number; alat: number }> = {};
  tasks.forEach((t) => {
    const hasKids = (childrenMap[t.id] || []).length > 0;
    // Kalau task punya children → summary, skip leaf logic
    if (hasKids || t.is_summary) return;

    const c = costMap[t.id];
    const manual = Number(t.cost) || 0;
    if (c && c.total > 0) {
      leafCost[t.id] = c;
    } else if (manual > 0) {
      leafCost[t.id] = { total: manual, upah: 0, bahan: 0, alat: 0 };
    }
  });

  // 4. Recursive rollup untuk summary
  const rollupCache: Record<string, { total: number; upah: number; bahan: number; alat: number }> = {};

  function rollup(taskId: string, visited: Set<string> = new Set()): { total: number; upah: number; bahan: number; alat: number } {
    if (rollupCache[taskId]) return rollupCache[taskId];
    if (visited.has(taskId)) return { total: 0, upah: 0, bahan: 0, alat: 0 };
    visited.add(taskId);

    const t = taskById[taskId];
    if (!t) return { total: 0, upah: 0, bahan: 0, alat: 0 };

    const hasKids = (childrenMap[taskId] || []).length > 0;
    const isSummary = hasKids || t.is_summary;

    if (!isSummary) {
      const cost = leafCost[taskId] || { total: 0, upah: 0, bahan: 0, alat: 0 };
      rollupCache[taskId] = cost;
      return cost;
    }

    const children = childrenMap[taskId] || [];
    const result = { total: 0, upah: 0, bahan: 0, alat: 0 };
    children.forEach((childId) => {
      const childCost = rollup(childId, visited);
      result.total += childCost.total;
      result.upah += childCost.upah;
      result.bahan += childCost.bahan;
      result.alat += childCost.alat;
    });
    rollupCache[taskId] = result;
    return result;
  }

  // 5. Map hasil ke tasks
  return tasks.map((t) => {
    const cost = rollup(t.id);
    const hasKids = (childrenMap[t.id] || []).length > 0;
    return {
      ...t,
      total_cost: cost.total,
      cost_breakdown: cost.total > 0 ? cost : undefined,
      has_children: hasKids,
      is_effective_summary: !!t.is_summary || hasKids,
    };
  });
}

export async function getTaskById(taskId: string): Promise<Task | null> {
  const supabase: any = await createClient();

  const { data, error } = await supabase
    .from('tasks')
    .select(`
      *,
      ahsp:ahsp_id ( ahsp_code, description, unit )
    `)
    .eq('id', taskId)
    .single();

  if (error) {
    console.error('[getTaskById]', error.message);
    return null;
  }

  if (!data) return null;

  return {
    ...data,
    ahsp_code: data.ahsp?.ahsp_code || null,
    ahsp_description: data.ahsp?.description || null,
    ahsp_unit: data.ahsp?.unit || null,
  } as Task;
}