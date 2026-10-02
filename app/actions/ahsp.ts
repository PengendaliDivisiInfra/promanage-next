'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';
import { calculateHSP, MAX_OVERHEAD_PCT, MAX_SMKK_PCT } from '@/lib/ahsp/types';

export async function getAHSPList() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const adminClient = createAdminClient();
  const { data: profile } = await (adminClient.from('profiles') as any).select('org_id').eq('id', user.id).single();
  if (!profile?.org_id) return [];

  const { data: ahspList } = await (adminClient.from('master_ahsp') as any)
    .select('*').eq('org_id', profile.org_id).order('ahsp_code', { ascending: true });

  if (!ahspList || ahspList.length === 0) return [];

  const ahspIds = ahspList.map((a: any) => a.id);

  const { data: components } = await (adminClient.from('ahsp_components') as any)
    .select('id, ahsp_id, hsd_id, component_type, coefficient, hsd:master_hsd(id, code, name, unit, base_price, actual_price, category)')
    .in('ahsp_id', ahspIds);

  const grouped: Record<string, any[]> = {};
  (components || []).forEach((c: any) => {
    if (!grouped[c.ahsp_id]) grouped[c.ahsp_id] = [];
    grouped[c.ahsp_id].push(c);
  });

  return ahspList.map((ahsp: any) => {
    const comps = grouped[ahsp.id] || [];
    const calc = calculateHSP(
      comps.map((c: any) => ({
        coefficient: Number(c.coefficient) || 0,
        base_price: Number(c.hsd?.base_price) || 0,
        actual_price: Number(c.hsd?.actual_price) || 0,
      })),
      Number(ahsp.overhead_pct) || 10,
      Number(ahsp.smkk_pct) || 0
    );
    return { ...ahsp, components: comps, ...calc };
  });
}

export async function createAHSP(formData: FormData) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const adminClient = createAdminClient();
    const { data: profile } = await (adminClient.from('profiles') as any).select('org_id').eq('id', user.id).single();
    if (!profile?.org_id) return { ok: false, error: 'No organization' };

    const overheadRaw = Number(formData.get('overhead_pct')) || 10;
    const smkkRaw = Number(formData.get('smkk_pct')) || 0;

    const payload = {
      org_id: profile.org_id,
      ahsp_code: String(formData.get('ahsp_code') || '').trim(),
      description: String(formData.get('description') || '').trim(),
      unit: String(formData.get('unit') || '').trim(),
      sda_category: (formData.get('sda_category') as string) || null,
      overhead_pct: Math.min(overheadRaw, MAX_OVERHEAD_PCT),
      smkk_pct: Math.min(smkkRaw, MAX_SMKK_PCT),
      regulation_ref: 'SE DJBK No. 47/SE/Dk/2026',
      notes: (formData.get('notes') as string) || null,
    };

    if (!payload.ahsp_code || !payload.description || !payload.unit) {
      return { ok: false, error: 'Kode, Deskripsi, dan Satuan wajib diisi' };
    }

    const { data, error } = await (adminClient.from('master_ahsp') as any)
      .insert([payload]).select('id').single();

    if (error) {
      if (error.code === '23505') return { ok: false, error: `Kode AHSP "${payload.ahsp_code}" sudah dipakai.` };
      return { ok: false, error: error.message };
    }

    revalidatePath('/calculator');
    return { ok: true, id: data.id };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

export async function deleteAHSP(id: string) {
  try {
    const adminClient = createAdminClient();
    const { error } = await (adminClient.from('master_ahsp') as any).delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    revalidatePath('/calculator');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

export async function addAHSPComponent(ahspId: string, hsdId: string, coefficient: number) {
  try {
    const adminClient = createAdminClient();
    const { data: hsd } = await (adminClient.from('master_hsd') as any).select('category').eq('id', hsdId).single();
    if (!hsd) return { ok: false, error: 'HSD tidak ditemukan' };

    const { error } = await (adminClient.from('ahsp_components') as any).insert([{
      ahsp_id: ahspId,
      hsd_id: hsdId,
      component_type: hsd.category,
      coefficient: Number(coefficient) || 0,
    }]);

    if (error) return { ok: false, error: error.message };
    revalidatePath('/calculator');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

export async function removeAHSPComponent(componentId: string) {
  try {
    const adminClient = createAdminClient();
    const { error } = await (adminClient.from('ahsp_components') as any).delete().eq('id', componentId);
    if (error) return { ok: false, error: error.message };
    revalidatePath('/calculator');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}
// ============================================================================
// P0-1: Guard is_normative — tolak edit koefisien kalau AHSP bersifat Normatif.
// SE DJBK No. 47/SE/Dk/2026: koefisien AHSP Normatif (A.1.*, A.2.*) tidak boleh
// diubah. Hanya AHSP Informatif (A.3.*) yang boleh diedit.
// ============================================================================
export async function updateAHSPComponent(componentId: string, newCoefficient: number) {
  try {
    const adminClient = createAdminClient();

    // Fetch component + parent AHSP untuk cek is_normative
    const { data: comp, error: compErr } = await (adminClient.from('ahsp_components') as any)
      .select('id, ahsp_id, master_ahsp:ahsp_id (id, ahsp_code, is_normative)')
      .eq('id', componentId)
      .single();

    if (compErr || !comp) {
      return { ok: false, error: 'Komponen tidak ditemukan' };
    }

    const parent = (comp as any).master_ahsp;
    if (!parent) {
      return { ok: false, error: 'AHSP induk tidak ditemukan' };
    }

    if (parent.is_normative === true) {
      return {
        ok: false,
        error: `AHSP "${parent.ahsp_code}" bersifat Normatif (SE 47/2026). Koefisien tidak boleh diubah.`,
      };
    }

    const coef = Number(newCoefficient);
    if (!isFinite(coef) || coef < 0) {
      return { ok: false, error: 'Koefisien harus angka >= 0' };
    }

    const { error: updErr } = await (adminClient.from('ahsp_components') as any)
      .update({ coefficient: coef })
      .eq('id', componentId);

    if (updErr) return { ok: false, error: updErr.message };

    revalidatePath('/calculator');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}


// ============================================================================
// P0-1: Guard is_normative — tolak edit koefisien kalau AHSP bersifat Normatif.
// ============================================================================
export async function updateAHSPComponent(componentId: string, newCoefficient: number) {
  try {
    const adminClient = createAdminClient();

    const { data: comp, error: compErr } = await (adminClient.from('ahsp_components') as any)
      .select('id, ahsp_id, master_ahsp:ahsp_id (id, ahsp_code, is_normative)')
      .eq('id', componentId)
      .single();

    if (compErr || !comp) return { ok: false, error: 'Komponen tidak ditemukan' };

    const parent = (comp as any).master_ahsp;
    if (!parent) return { ok: false, error: 'AHSP induk tidak ditemukan' };

    if (parent.is_normative === true) {
      return {
        ok: false,
        error: `AHSP "${parent.ahsp_code}" bersifat Normatif (SE 47/2026). Koefisien tidak boleh diubah.`,
      };
    }

    const coef = Number(newCoefficient);
    if (!isFinite(coef) || coef < 0) return { ok: false, error: 'Koefisien harus angka >= 0' };

    const { error: updErr } = await (adminClient.from('ahsp_components') as any)
      .update({ coefficient: coef })
      .eq('id', componentId);

    if (updErr) return { ok: false, error: updErr.message };

    revalidatePath('/calculator');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}