'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function recordProgress(input: {
  taskId: string;
  progressPct: number;
  notes?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not authenticated' };

  const { data: task, error: tErr } = await supabase
    .from('tasks')
    .select('id, project_id, progress_pct')
    .eq('id', input.taskId)
    .single();
  if (tErr || !task) return { ok: false, error: 'Task not found' };

  // Insert snapshot with notes (trigger only fires on tasks update)
  const { error: hErr } = await (supabase as any).from('progress_history')
    .insert({
      task_id: input.taskId,
      project_id: task.project_id,
      progress_pct: input.progressPct,
      recorded_by: user.id,
      notes: input.notes ?? null,
      source: 'manual',
    });
  if (hErr) return { ok: false, error: hErr.message };

  // Update task (trigger will skip duplicate since same value)
  const { error: uErr } = await supabase
    .from('tasks')
    .update({ progress_pct: input.progressPct })
    .eq('id', input.taskId);
  if (uErr) return { ok: false, error: uErr.message };

  revalidatePath('/tracking');
  return { ok: true };
}

export async function getProgressHistory(taskId: string) {
  const supabase = await createClient();
  const { data } = await (supabase as any).from('progress_history')
    .select('*')
    .eq('task_id', taskId)
    .order('recorded_at', { ascending: true });
  return data ?? [];
}

export async function getProjectProgressHistory(projectId: string) {
  const supabase = await createClient();
  const { data } = await (supabase as any).from('progress_history')
    .select('*')
    .eq('project_id', projectId)
    .order('recorded_at', { ascending: true });
  return data ?? [];
}
