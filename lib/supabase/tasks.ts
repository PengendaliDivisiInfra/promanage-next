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
    // Fallback: query tanpa join (kalau FK belum ada)
    const { data: fallback } = await supabase
      .from('tasks').select('*')
      .eq('project_id', projectId)
      .order('wbs', { ascending: true })
      .order('task_code', { ascending: true });
    return (fallback || []) as Task[];
  }

  return (data || []).map((row: any) => ({
    ...row,
    ahsp_code: row.ahsp?.ahsp_code || null,
    ahsp_description: row.ahsp?.description || null,
    ahsp_unit: row.ahsp?.unit || null,
  })) as Task[];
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