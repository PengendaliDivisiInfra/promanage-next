'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { EvmSnapshotRow, SnapshotListData, FreezeResult } from '@/lib/ipmr/types-snapshot';

function currentMonthKey(): string {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

export async function listEvmSnapshots(projectId: string): Promise<SnapshotListData | null> {
  try {
    const admin = createAdminClient();

    const { data: project } = await (admin.from('projects') as any)
      .select('id, name, code')
      .eq('id', projectId)
      .maybeSingle();
    if (!project) return null;

    const { data } = await (admin.from('evm_snapshots') as any)
      .select('*')
      .eq('project_id', projectId)
      .order('month_key', { ascending: false });

    const rows: EvmSnapshotRow[] = (data || []) as EvmSnapshotRow[];
    const frozenCount = rows.filter((r) => r.is_frozen).length;

    return {
      project: { id: project.id, name: project.name, code: project.code || '-' },
      rows,
      current_month: currentMonthKey(),
      frozen_count: frozenCount,
      total_count: rows.length,
    };
  } catch (err) {
    console.error('[listEvmSnapshots]', err);
    return null;
  }
}

export async function freezeEvmSnapshot(
  projectId: string,
  monthKey: string
): Promise<FreezeResult> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Unauthorized' };

    // Guard: tidak boleh freeze bulan berjalan
    if (monthKey >= currentMonthKey()) {
      return { ok: false, error: 'Bulan berjalan tidak boleh di-freeze. Freeze hanya untuk bulan yang sudah terlewati.' };
    }

    const admin = createAdminClient();

    const { data: existing } = await (admin.from('evm_snapshots') as any)
      .select('id, is_frozen')
      .eq('project_id', projectId)
      .eq('month_key', monthKey)
      .maybeSingle();

    if (!existing) {
      return { ok: false, error: 'Snapshot bulan ' + monthKey + ' belum ada. Rekam dulu via dashboard.' };
    }
    if (existing.is_frozen) {
      return { ok: false, error: 'Snapshot sudah di-freeze.' };
    }

    const { error } = await (admin.from('evm_snapshots') as any)
      .update({
        is_frozen: true,
        frozen_at: new Date().toISOString(),
        frozen_by: user.id,
      })
      .eq('project_id', projectId)
      .eq('month_key', monthKey);

    if (error) return { ok: false, error: error.message };

    revalidatePath('/reports/ipmr/' + projectId + '/snapshots');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'unknown' };
  }
}

export async function unfreezeEvmSnapshot(
  projectId: string,
  monthKey: string
): Promise<FreezeResult> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Unauthorized' };

    const admin = createAdminClient();

    // Guard: super admin only
    const { data: profile } = await (admin.from('profiles') as any)
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (profile?.role !== 'owner' && profile?.role !== 'admin') {
      return { ok: false, error: 'Unfreeze hanya boleh dilakukan oleh owner/admin.' };
    }

    const { error } = await (admin.from('evm_snapshots') as any)
      .update({
        is_frozen: false,
        frozen_at: null,
        frozen_by: null,
      })
      .eq('project_id', projectId)
      .eq('month_key', monthKey);

    if (error) return { ok: false, error: error.message };

    revalidatePath('/reports/ipmr/' + projectId + '/snapshots');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'unknown' };
  }
}