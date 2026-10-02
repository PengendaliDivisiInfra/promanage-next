'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import type { Database } from '@/lib/supabase/types';

type TaskUpdate = Database['public']['Tables']['tasks']['Update'];

export interface TaskFormData {
  task_code: string;
  wbs?: string;
  name: string;
  duration_days: number;
  start_date?: string;
  finish_date?: string;
  progress_pct?: number;
  priority?: string;
  assignee?: string;
  tags?: string[];
  notes?: string;
  cost?: number;
  constraint_type?: string;
  schedule_mode?: string;
  is_milestone?: boolean;
}

// ============================================================
// HELPER: Auto-trigger CPM recalculation
// Selalu dibungkus try/catch agar operasi utama tidak gagal
// ============================================================
async function triggerCPM(projectId: string): Promise<void> {
  if (!projectId) return;
  try {
    const { recalculateSchedule } = await import('./cpm');
    const cpmResult = await recalculateSchedule(projectId);
    if (cpmResult.ok) {
      console.log(`✅ CPM auto-recalculated. Duration: ${cpmResult.project_duration} days, Critical: ${cpmResult.critical_path_count}`);
    } else {
      console.warn(`⚠️ CPM auto-recalc failed: ${cpmResult.error}`);
    }
  } catch (err) {
    // Jangan gagalkan operasi utama hanya karena CPM gagal
    console.error('[triggerCPM] Auto CPM recalculation failed:', err);
  }
}

// ============================================================
// CREATE TASK
// ============================================================
export async function createTask(projectId: string, data: TaskFormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not authenticated' };

  const wbs = String(data.wbs || '').trim().replace(/\.+$/, '').replace(/\.+/g, '.');
  const outline_level = wbs ? wbs.split('.').length : 1;

  const { data: task, error } = await supabase
    .from('tasks')
    .insert({
      project_id: projectId,
      task_code: data.task_code.trim(),
      wbs: wbs || null,
      outline_level,
      name: data.name.trim(),
      duration_days: Number(data.duration_days) || 0,
      start_date: data.start_date || null,
      finish_date: data.finish_date || null,
      progress_pct: Number(data.progress_pct) || 0,
      priority: data.priority || 'medium',
      assignee: data.assignee || null,
      tags: data.tags || [],
      notes: data.notes || null,
      cost: Number(data.cost) || 0,
      constraint_type: data.constraint_type || 'ASAP',
      schedule_mode: data.schedule_mode || 'auto',
      is_milestone: !!data.is_milestone,
    })
    .select('id, task_code')
    .single();

  if (error) {
    console.error('[createTask]', error.message);
    if (error.code === '23505' || error.message.includes('duplicate key')) {
      return { ok: false, error: `ID "${data.task_code}" sudah dipakai. Gunakan ID lain.` };
    }
    return { ok: false, error: error.message };
  }

  // Auto-trigger CPM setelah create berhasil
  await triggerCPM(projectId);

  revalidatePath('/tasks');
  revalidatePath('/gantt');
  revalidatePath('/dashboard');
  return { ok: true, task };
}

// ============================================================
// UPDATE TASK
// ============================================================
export async function updateTask(taskId: string, data: Partial<TaskFormData>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not authenticated' };

  // Ambil project_id dulu agar bisa trigger CPM
  const { data: existing } = await supabase
    .from('tasks')
    .select('project_id')
    .eq('id', taskId)
    .single();

  const projectId = existing?.project_id;

  const updates: TaskUpdate = {};
  if (data.task_code !== undefined) updates.task_code = data.task_code.trim();
  if (data.wbs !== undefined) {
    const wbs = String(data.wbs || '').trim().replace(/\.+$/, '').replace(/\.+/g, '.');
    updates.wbs = wbs || null;
    updates.outline_level = wbs ? wbs.split('.').length : 1;
  }
  if (data.name !== undefined) updates.name = data.name.trim();
  if (data.duration_days !== undefined) updates.duration_days = Number(data.duration_days) || 0;
  if (data.start_date !== undefined) updates.start_date = data.start_date || null;
  if (data.finish_date !== undefined) updates.finish_date = data.finish_date || null;
  if (data.progress_pct !== undefined) updates.progress_pct = Number(data.progress_pct) || 0;
  if (data.priority !== undefined) updates.priority = data.priority;
  if (data.assignee !== undefined) updates.assignee = data.assignee || null;
  if (data.tags !== undefined) updates.tags = data.tags;
  if (data.notes !== undefined) updates.notes = data.notes || null;
  if (data.cost !== undefined) updates.cost = Number(data.cost) || 0;
  if (data.constraint_type !== undefined) updates.constraint_type = data.constraint_type;
  if (data.schedule_mode !== undefined) updates.schedule_mode = data.schedule_mode;
  if (data.is_milestone !== undefined) updates.is_milestone = !!data.is_milestone;

  const { error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', taskId);

  if (error) {
    console.error('[updateTask]', error.message);
    return { ok: false, error: error.message };
  }

  // Auto-trigger CPM setelah update berhasil
  if (projectId) await triggerCPM(projectId);

  revalidatePath('/tasks');
  revalidatePath('/gantt');
  revalidatePath('/dashboard');
  return { ok: true };
}

// ============================================================
// DELETE TASK
// ============================================================
export async function deleteTask(taskId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not authenticated' };

  // Ambil project_id dulu sebelum delete
  const { data: existing } = await supabase
    .from('tasks')
    .select('project_id')
    .eq('id', taskId)
    .single();

  const projectId = existing?.project_id;

  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId);

  if (error) {
    console.error('[deleteTask]', error.message);
    return { ok: false, error: error.message };
  }

  // Auto-trigger CPM setelah delete berhasil
  if (projectId) await triggerCPM(projectId);

  revalidatePath('/tasks');
  revalidatePath('/gantt');
  revalidatePath('/dashboard');
  return { ok: true };
}

// ============================================================
// UPDATE TASK PROGRESS
// ============================================================
export async function updateTaskProgress(taskId: string, progress: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not authenticated' };

  const { error } = await supabase
    .from('tasks')
    .update({ progress_pct: Math.max(0, Math.min(100, Number(progress) || 0)) })
    .eq('id', taskId);

  if (error) return { ok: false, error: error.message };

  revalidatePath('/tasks');
  revalidatePath('/dashboard');
  return { ok: true };
}