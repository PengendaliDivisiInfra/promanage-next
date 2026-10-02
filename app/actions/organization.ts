'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export interface OrganizationFormData {
  name: string;
  slug: string;
}

export async function createOrganization(data: OrganizationFormData) {
  // 1. Verify user via regular client (reads cookie)
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: 'Not authenticated' };
  }

  // 2. Use admin client to bypass RLS for onboarding
  const admin = createAdminClient();

  // Cek apakah user sudah punya org
  const { data: profile } = await admin
    .from('profiles')
    .select('org_id')
    .eq('id', user.id)
    .single();

  if (profile?.org_id) {
    return { ok: false, error: 'User already has an organization' };
  }

  // Buat organization
  const { data: org, error: orgError } = await admin
    .from('organizations')
    .insert({
      name: data.name,
      slug: data.slug,
      plan: 'free',
    })
    .select('id')
    .single();

  if (orgError || !org) {
    return { ok: false, error: orgError?.message || 'Failed to create org' };
  }

  // Update profile dengan org_id + role
  const { error: profileError } = await admin
    .from('profiles')
    .update({
      org_id: org.id,
      role: 'owner',
    })
    .eq('id', user.id);

  if (profileError) {
    return { ok: false, error: profileError.message };
  }

  revalidatePath('/dashboard');
  return { ok: true, orgId: org.id };
}

export async function updateOrganization(data: OrganizationFormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: 'Not authenticated' };
  }

  const admin = createAdminClient();

  const { data: profile } = await admin
    .from('profiles')
    .select('org_id, role')
    .eq('id', user.id)
    .single();

  if (!profile?.org_id) {
    return { ok: false, error: 'No organization' };
  }

  if (profile.role !== 'owner' && profile.role !== 'admin') {
    return { ok: false, error: 'Only owner/admin can update' };
  }

  const { error } = await admin
    .from('organizations')
    .update({
      name: data.name,
      slug: data.slug,
    })
    .eq('id', profile.org_id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath('/settings/organization');
  return { ok: true };
}