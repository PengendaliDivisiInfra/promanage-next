import { createAdminClient } from '@/lib/supabase/admin';

export type ProjectRole = 'owner' | 'member' | 'viewer';

const RANK: Record<ProjectRole, number> = { viewer: 1, member: 2, owner: 3 };

/**
 * Cek apakah user punya akses ke project.
 * Return { ok: true, role } kalau punya akses sesuai minimum role.
 * Return { ok: false, error } kalau tidak.
 */
export async function assertProjectAccess(
  userId: string,
  projectId: string,
  minRole: ProjectRole = 'viewer',
): Promise<{ ok: true; role: ProjectRole } | { ok: false; error: string }> {
  const admin = createAdminClient();
  const { data: member } = await (admin.from('project_members') as any)
    .select('role')
    .eq('project_id', projectId)
    .eq('user_id', userId)
    .maybeSingle();

  if (!member) {
    return { ok: false, error: 'Akses ditolak: Anda bukan member proyek ini' };
  }
  const role = member.role as ProjectRole;
  if (RANK[role] < RANK[minRole]) {
    return { ok: false, error: `Akses ditolak: butuh role minimal '${minRole}'` };
  }
  return { ok: true, role };
}

/**
 * Ambil daftar project_id yang user jadi member.
 */
export async function listUserProjectIds(userId: string): Promise<string[]> {
  const admin = createAdminClient();
  const { data } = await (admin.from('project_members') as any)
    .select('project_id')
    .eq('user_id', userId);
  return (data || []).map((r: any) => r.project_id);
}