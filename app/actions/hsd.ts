'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export async function getHSDList() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const adminClient = createAdminClient();
  
  // Tambahkan 'as any' untuk bypass type checking
  const { data: profile } = await (adminClient
    .from('profiles') as any)
    .select('org_id')
    .eq('id', user.id)
    .single();

  if (!profile?.org_id) return [];

  const { data, error } = await (adminClient
    .from('master_hsd') as any)
    .select('*')
    .eq('org_id', profile.org_id)
    .order('category', { ascending: true })
    .order('code', { ascending: true });

  if (error) {
    console.error('Error fetching HSD:', error);
    return [];
  }

  return data || [];
}

export async function createHSD(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not authenticated' };

  const adminClient = createAdminClient();
  const { data: profile } = await (adminClient
    .from('profiles') as any)
    .select('org_id')
    .eq('id', user.id)
    .single();

  if (!profile?.org_id) return { ok: false, error: 'No organization found' };

  const payload = {
    org_id: profile.org_id,
    category: formData.get('category') as string,
    code: formData.get('code') as string,
    name: formData.get('name') as string,
    unit: formData.get('unit') as string,
    base_price: Number(formData.get('base_price')) || 0,
    actual_price: Number(formData.get('actual_price')) || 0,
  };

  const { error } = await (adminClient
    .from('master_hsd') as any)
    .insert([payload]);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath('/hsd');
  return { ok: true };
}