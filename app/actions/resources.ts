'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { assertProjectAccess } from '@/lib/auth/project-access';
import { getProjectResources, getProjectCostRollup } from '@/lib/resources/project-resources';

// ============================================================
// LIST project resources
// ============================================================
export async function listProjectResources(projectId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not authenticated', data: [] };

  const access = await assertProjectAccess(user.id, projectId, 'viewer');
  if (!access.ok) return { ok: false, error: access.error, data: [] };

  const data = await getProjectResources(projectId);
  return { ok: true, data };
}

// ============================================================
// UPDATE resource (name, std_rate, unit)
// ============================================================
export async function updateResource(
  projectId: string,
  resourceId: string,
  updates: { name?: string; std_rate?: number; unit?: string },
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const access = await assertProjectAccess(user.id, projectId, 'member');
    if (!access.ok) return { ok: false, error: access.error };

    const patch: any = {};
    if (updates.name !== undefined) patch.name = updates.name.trim();
    if (updates.std_rate !== undefined) patch.std_rate = Number(updates.std_rate) || 0;
    if (updates.unit !== undefined) patch.unit = updates.unit.trim() || null;

    if (Object.keys(patch).length === 0) {
      return { ok: false, error: 'No updates provided' };
    }

    const admin = createAdminClient();
    const { error } = await (admin.from('resources') as any)
      .update(patch)
      .eq('id', resourceId)
      .eq('project_id', projectId);

    if (error) return { ok: false, error: error.message };

    revalidatePath(`/settings/projects/${projectId}/resources`);
    revalidatePath('/resources');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

// ============================================================
// DELETE resource (soft delete: is_active=false)
// ============================================================
export async function deleteResource(projectId: string, resourceId: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const access = await assertProjectAccess(user.id, projectId, 'member');
    if (!access.ok) return { ok: false, error: access.error };

    const admin = createAdminClient();

    // Cek apakah masih ada assignment
    const { count } = await (admin.from('assignments') as any)
      .select('id', { count: 'exact', head: true })
      .eq('resource_id', resourceId);

    if (count && count > 0) {
      return {
        ok: false,
        error: `Resource masih dipakai di ${count} assignment. Hapus assignment dulu atau nonaktifkan manual.`,
      };
    }

    const { error } = await (admin.from('resources') as any)
      .update({ is_active: false })
      .eq('id', resourceId)
      .eq('project_id', projectId);

    if (error) return { ok: false, error: error.message };

    revalidatePath(`/settings/projects/${projectId}/resources`);
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

// ============================================================
// COST ROLLUP (untuk preview di RAB)
// ============================================================
export async function getProjectCostRollupAction(projectId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not authenticated' };

  const access = await assertProjectAccess(user.id, projectId, 'viewer');
  if (!access.ok) return { ok: false, error: access.error };

  const data = await getProjectCostRollup(projectId);
  return { ok: true, data };
}

// ============================================================
// MANUAL SYNC (trigger re-sync dari task_resources)
// ============================================================
export async function syncProjectResources(projectId: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const access = await assertProjectAccess(user.id, projectId, 'member');
    if (!access.ok) return { ok: false, error: access.error };

    const admin = createAdminClient();

    // Panggil function sync per unique task_id
    const { data: tasks } = await (admin.from('task_resources') as any)
      .select('task_id')
      .eq('project_id', projectId);

    const uniqueTaskIds = Array.from(new Set((tasks || []).map((t: any) => t.task_id)));

    let processed = 0;
    for (const taskId of uniqueTaskIds) {
      const { error } = await (admin.rpc as any)('sync_task_resources_to_assignments', {
        p_task_id: taskId,
      });
      if (!error) processed++;
    }

    revalidatePath(`/settings/projects/${projectId}/resources`);
    revalidatePath('/resources');

    return { ok: true, processed, total: uniqueTaskIds.length };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}
// ============================================================
// UPDATE capacity (max_units) — untuk Resource Graph inline edit
// ============================================================
export async function updateResourceCapacity(
  projectId: string,
  resourceId: string,
  maxUnits: number,
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const access = await assertProjectAccess(user.id, projectId, 'member');
    if (!access.ok) return { ok: false, error: access.error };

    const admin = createAdminClient();
    const { error } = await (admin.from('resources') as any)
      .update({ max_units: Number(maxUnits) || 100 })
      .eq('id', resourceId)
      .eq('project_id', projectId);

    if (error) return { ok: false, error: error.message };

    revalidatePath('/resources/graph');
    revalidatePath(`/settings/projects/${projectId}/resources`);
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}