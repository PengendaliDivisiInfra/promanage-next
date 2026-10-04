'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { assertProjectAccess } from '@/lib/auth/project-access';
import { getTaskAssignments, getTaskCostSummary } from '@/lib/resources/assignments';

// ============================================================
// LIST
// ============================================================
export async function listTaskAssignments(taskId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not authenticated', data: [], summary: null };

  const admin = createAdminClient();
  const { data: task } = await (admin.from('tasks') as any)
    .select('project_id').eq('id', taskId).single();
  if (!task) return { ok: false, error: 'Task tidak ditemukan', data: [], summary: null };

  const access = await assertProjectAccess(user.id, task.project_id, 'viewer');
  if (!access.ok) return { ok: false, error: access.error, data: [], summary: null };

  const [data, summary] = await Promise.all([
    getTaskAssignments(taskId),
    getTaskCostSummary(taskId),
  ]);
  return { ok: true, data, summary };
}

// ============================================================
// UPSERT (edit units / work_hours / notes)
// ============================================================
export async function updateAssignment(
  assignmentId: string,
  updates: { units?: number; work_hours?: number; notes?: string },
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const admin = createAdminClient();
    const { data: existing } = await (admin.from('assignments') as any)
      .select('id, task_id, source, tasks:task_id (project_id)')
      .eq('id', assignmentId)
      .single();
    if (!existing) return { ok: false, error: 'Assignment tidak ditemukan' };

    const projectId = (existing as any).tasks?.project_id;
    const access = await assertProjectAccess(user.id, projectId, 'member');
    if (!access.ok) return { ok: false, error: access.error };

    const patch: any = {};
    if (updates.units !== undefined) patch.units = Number(updates.units) || 0;
    if (updates.work_hours !== undefined) patch.work_hours = Number(updates.work_hours) || 0;
    if (updates.notes !== undefined) patch.notes = updates.notes || null;
    // Edit dari user = pindah source ke manual
    if (existing.source === 'ahsp_auto') patch.source = 'manual';

    const { error } = await (admin.from('assignments') as any)
      .update(patch)
      .eq('id', assignmentId);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/tasks');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

// ============================================================
// ADD (tambah assignment manual ke task)
// ============================================================
export async function addTaskAssignment(
  taskId: string,
  resourceId: string,
  units: number,
  workHours: number,
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const admin = createAdminClient();
    const { data: task } = await (admin.from('tasks') as any)
      .select('project_id').eq('id', taskId).single();
    if (!task) return { ok: false, error: 'Task tidak ditemukan' };

    const access = await assertProjectAccess(user.id, task.project_id, 'member');
    if (!access.ok) return { ok: false, error: access.error };

    // Cek resource milik project yang sama
    const { data: res } = await (admin.from('resources') as any)
      .select('id').eq('id', resourceId).eq('project_id', task.project_id).maybeSingle();
    if (!res) return { ok: false, error: 'Resource tidak ditemukan di project ini' };

    const { error } = await (admin.from('assignments') as any)
      .upsert({
        task_id: taskId,
        resource_id: resourceId,
        units: Number(units) || 0,
        work_hours: Number(workHours) || 0,
        effort_driven: false,
        source: 'manual',
      }, { onConflict: 'task_id,resource_id' });
    if (error) return { ok: false, error: error.message };

    revalidatePath('/tasks');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

// ============================================================
// DELETE
// ============================================================
export async function deleteAssignment(assignmentId: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const admin = createAdminClient();
    const { data: existing } = await (admin.from('assignments') as any)
      .select('id, task_id, source, tasks:task_id (project_id)')
      .eq('id', assignmentId)
      .single();
    if (!existing) return { ok: false, error: 'Assignment tidak ditemukan' };

    const projectId = (existing as any).tasks?.project_id;
    const access = await assertProjectAccess(user.id, projectId, 'member');
    if (!access.ok) return { ok: false, error: access.error };

    if (existing.source === 'ahsp_auto') {
      return { ok: false, error: 'Assignment otomatis dari AHSP. Klik "Reset ke AHSP" untuk restore semua.' };
    }

    const { error } = await (admin.from('assignments') as any)
      .delete()
      .eq('id', assignmentId);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/tasks');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

// ============================================================
// RESET to AHSP (hapus semua manual + re-explode)
// ============================================================
export async function resetTaskToAHSP(taskId: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const admin = createAdminClient();
    const { data: task } = await (admin.from('tasks') as any)
      .select('project_id, ahsp_id, volume').eq('id', taskId).single();
    if (!task) return { ok: false, error: 'Task tidak ditemukan' };

    const access = await assertProjectAccess(user.id, task.project_id, 'member');
    if (!access.ok) return { ok: false, error: access.error };

    if (!task.ahsp_id || !task.volume) {
      return { ok: false, error: 'Task belum punya AHSP + Volume' };
    }

    // Hapus semua assignment (auto + manual)
    await (admin.from('assignments') as any).delete().eq('task_id', taskId);

    // Re-explode via RPC
    const { error } = await (admin.rpc as any)('sync_task_resources_to_assignments', {
      p_task_id: taskId,
    });
    if (error) return { ok: false, error: error.message };

    revalidatePath('/tasks');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

// ============================================================
// LIST project resources untuk picker di AddResourceDialog
// ============================================================
export async function listProjectResourcesForPicker(projectId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const access = await assertProjectAccess(user.id, projectId, 'viewer');
  if (!access.ok) return [];

  const admin = createAdminClient();
  const { data } = await (admin.from('resources') as any)
    .select('id, code, name, category, unit, std_rate, source')
    .eq('project_id', projectId)
    .eq('is_active', true)
    .order('category', { ascending: true })
    .order('code', { ascending: true });

  return data || [];
}