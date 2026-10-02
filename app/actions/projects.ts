'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

// ============================================================
// LIST — semua project di org user
// ============================================================
export async function listProjects() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const admin = createAdminClient();
  const { data: profile } = await (admin.from('profiles') as any)
    .select('org_id, role').eq('id', user.id).single();
  if (!profile?.org_id) return [];

  const { data } = await (admin.from('projects') as any)
    .select('*')
    .eq('org_id', profile.org_id)
    .order('created_at', { ascending: false });

  return data || [];
}

// ============================================================
// GET ONE — detail
// ============================================================
export async function getProjectById(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const admin = createAdminClient();
  const { data } = await (admin.from('projects') as any)
    .select('*').eq('id', id).maybeSingle();
  return data || null;
}

// ============================================================
// CREATE
// ============================================================
export async function createProject(input: {
  code: string;
  name: string;
  description?: string;
  location?: string;
  project_start?: string;
  project_finish?: string;
  contract_number?: string;
  contract_date?: string;
  sppmk_date?: string;
  contract_value?: number;
  owner_name?: string;
  owner_address?: string;
  owner_contact?: string;
  company_name?: string;
  company_address?: string;
  company_phone?: string;
  company_email?: string;
  company_logo_url?: string;
  notes?: string;
}) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const admin = createAdminClient();
    const { data: profile } = await (admin.from('profiles') as any)
      .select('org_id').eq('id', user.id).single();
    if (!profile?.org_id) return { ok: false, error: 'No organization' };

    const code = String(input.code || '').trim().toUpperCase();
    const name = String(input.name || '').trim();
    if (!code || !name) return { ok: false, error: 'Kode dan Nama wajib diisi' };

    const { data: existing } = await (admin.from('projects') as any)
      .select('id').eq('org_id', profile.org_id).eq('code', code).maybeSingle();
    if (existing) return { ok: false, error: `Kode "${code}" sudah dipakai` };

    const { data, error } = await (admin.from('projects') as any)
      .insert([{
        org_id: profile.org_id,
        created_by: user.id,
        code,
        name,
        description: input.description?.trim() || null,
        location: input.location?.trim() || null,
        project_start: input.project_start || null,
        project_finish: input.project_finish || null,
        contract_number: input.contract_number?.trim() || null,
        contract_date: input.contract_date || null,
        sppmk_date: input.sppmk_date || null,
        contract_value: input.contract_value || null,
        owner_name: input.owner_name?.trim() || null,
        owner_address: input.owner_address?.trim() || null,
        owner_contact: input.owner_contact?.trim() || null,
        company_name: input.company_name?.trim() || null,
        company_address: input.company_address?.trim() || null,
        company_phone: input.company_phone?.trim() || null,
        company_email: input.company_email?.trim() || null,
        company_logo_url: input.company_logo_url?.trim() || null,
        notes: input.notes?.trim() || null,
        status: 'active',
      }])
      .select('id, code, name')
      .single();

    if (error) return { ok: false, error: error.message };

    revalidatePath('/calculator');
    revalidatePath('/settings/projects');
    return { ok: true, project: data };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

// ============================================================
// UPDATE — semua field
// ============================================================
export async function updateProject(id: string, input: any) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const admin = createAdminClient();
    const payload: any = {
      updated_at: new Date().toISOString(),
    };

    const textFields = [
      'name', 'description', 'location', 'contract_number',
      'owner_name', 'owner_address', 'owner_contact',
      'company_name', 'company_address', 'company_phone',
      'company_email', 'company_logo_url', 'notes', 'status',
    ];
    for (const f of textFields) {
      if (input[f] !== undefined) payload[f] = input[f]?.trim?.() || null;
    }

    const dateFields = ['project_start', 'project_finish', 'contract_date', 'sppmk_date', 'status_date'];
    for (const f of dateFields) {
      if (input[f] !== undefined) payload[f] = input[f] || null;
    }

    if (input.contract_value !== undefined) {
      payload.contract_value = input.contract_value === '' || input.contract_value === null
        ? null
        : Number(input.contract_value);
    }

    const { error } = await (admin.from('projects') as any)
      .update(payload).eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/settings/projects');
    revalidatePath(`/settings/projects/${id}`);
    revalidatePath('/calculator');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

// ============================================================
// DELETE
// ============================================================
export async function deleteProject(id: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const admin = createAdminClient();
    const { error } = await (admin.from('projects') as any).delete().eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/settings/projects');
    revalidatePath('/calculator');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}