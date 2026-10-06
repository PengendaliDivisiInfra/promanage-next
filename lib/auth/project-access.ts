import { createAdminClient } from '@/lib/supabase/admin';

export type ProjectRole = 'owner' | 'member' | 'viewer';

const RANK: Record<ProjectRole, number> = { viewer: 1, member: 2, owner: 3 };

/**
 * Check if user is a super admin (platform owner).
 * Super admins bypass org filters and can access all projects.
 */
export async function isSuperAdmin(userId: string): Promise<boolean> {
  const admin = createAdminClient();
  const { data } = await (admin.from('profiles') as any)
    .select('is_super_admin')
    .eq('id', userId)
    .maybeSingle();
  return !!(data as any)?.is_super_admin;
}

/**
 * Cek akses user ke project.
 * Super admin: selalu ok, role 'owner'.
 */
export async function assertProjectAccess(
  userId: string,
  projectId: string,
  minRole: ProjectRole = 'viewer',
): Promise<{ ok: true; role: ProjectRole } | { ok: false; error: string }> {
  if (await isSuperAdmin(userId)) {
    return { ok: true, role: 'owner' };
  }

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
    return { ok: false, error: `Akses ditolak: butuh role minimal ${minRole}` };
  }
  return { ok: true, role };
}

/**
 * Ambil daftar project_id yang user jadi member.
 * Super admin: return SEMUA project id (semua org).
 */
export async function listUserProjectIds(userId: string): Promise<string[]> {
  const admin = createAdminClient();

  if (await isSuperAdmin(userId)) {
    const { data } = await (admin.from('projects') as any)
      .select('id')
      .is('deleted_at', null);
    return (data || []).map((r: any) => r.id);
  }

  const { data } = await (admin.from('project_members') as any)
    .select('project_id')
    .eq('user_id', userId);
  return (data || []).map((r: any) => r.project_id);
}