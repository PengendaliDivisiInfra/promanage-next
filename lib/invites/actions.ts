'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { assertProjectAccess } from '@/lib/auth/project-access';
import { CreateInviteSchema, AcceptInviteSchema } from './schema';
import { generateInviteToken, getInviteExpiry, isInviteExpired } from './token';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createInvite(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: 'Unauthorized' };

  const parsed = CreateInviteSchema.safeParse({
    project_id: formData.get('project_id'),
    email: formData.get('email') || undefined,
    role: formData.get('role') || 'member',
    expires_in_days: formData.get('expires_in_days') || 14,
  });
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message || 'Invalid input' };
  }

  const { project_id, email, role, expires_in_days } = parsed.data;

  const access = await assertProjectAccess(user.id, project_id, 'owner');
  if (!access.ok) return { ok: false as const, error: access.error };

  const token = generateInviteToken();
  const expires_at = getInviteExpiry(expires_in_days);

  const admin = createAdminClient() as any;
  const { data, error } = await admin
    .from('project_invites')
    .insert({
      token,
      project_id,
      email: email || null,
      role,
      created_by: user.id,
      expires_at,
    })
    .select('id, token, expires_at')
    .single();

  if (error) return { ok: false as const, error: error.message };

  revalidatePath('/settings/projects/' + project_id + '/members');
  return { ok: true as const, invite: data };
}

export async function revokeInvite(inviteId: string, projectId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: 'Unauthorized' };

  const access = await assertProjectAccess(user.id, projectId, 'owner');
  if (!access.ok) return { ok: false as const, error: access.error };

  const admin = createAdminClient() as any;
  const { error } = await admin
    .from('project_invites')
    .update({ revoked_at: new Date().toISOString() })
    .eq('id', inviteId)
    .eq('project_id', projectId);

  if (error) return { ok: false as const, error: error.message };
  revalidatePath('/settings/projects/' + projectId + '/members');
  return { ok: true as const };
}

export async function acceptInvite(token: string) {
  const parsed = AcceptInviteSchema.safeParse({ token });
  if (!parsed.success) return { ok: false as const, error: 'Invalid token' };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login?returnTo=/invite/' + token);
  }

  const admin = createAdminClient() as any;

  const { data: invite, error: fetchErr } = await admin
    .from('project_invites')
    .select('id, project_id, role, expires_at, used_at, revoked_at, created_by')
    .eq('token', token)
    .maybeSingle();

  if (fetchErr || !invite) return { ok: false as const, error: 'Invite tidak ditemukan' };
  if (invite.used_at) return { ok: false as const, error: 'Invite sudah digunakan' };
  if (invite.revoked_at) return { ok: false as const, error: 'Invite sudah dicabut' };
  if (isInviteExpired(invite.expires_at)) return { ok: false as const, error: 'Invite sudah kadaluarsa' };

  const { error: memberErr } = await admin
    .from('project_members')
    .upsert(
      {
        project_id: invite.project_id,
        user_id: user!.id,
        role: invite.role,
        invited_by: invite.created_by,
      },
      { onConflict: 'project_id,user_id', ignoreDuplicates: false },
    );

  if (memberErr) return { ok: false as const, error: memberErr.message };

  await admin
    .from('project_invites')
    .update({ used_at: new Date().toISOString(), used_by: user!.id })
    .eq('id', invite.id);

  revalidatePath('/settings/projects/' + invite.project_id + '/members');
  return { ok: true as const, project_id: invite.project_id as string };
}
