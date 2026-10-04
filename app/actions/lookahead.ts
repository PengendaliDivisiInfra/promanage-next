'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { assertProjectAccess } from '@/lib/auth/project-access';

export async function updateReadiness(
  taskId: string,
  field: 'material_ready' | 'alat_ready' | 'tenaga_ready',
  value: boolean,
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const admin = createAdminClient();

    // Cek akses project
    const { data: task } = await (admin.from('tasks') as any)
      .select('project_id').eq('id', taskId).single();
    if (!task) return { ok: false, error: 'Task tidak ditemukan' };

    const access = await assertProjectAccess(user.id, task.project_id, 'member');
    if (!access.ok) return { ok: false, error: access.error };

    // Upsert
    const payload: any = { task_id: taskId, updated_at: new Date().toISOString() };
    payload[field] = value;

    const { error } = await (admin.from('lookahead_readiness') as any)
      .upsert(payload, { onConflict: 'task_id' });

    if (error) return { ok: false, error: error.message };

    revalidatePath('/lookahead');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}