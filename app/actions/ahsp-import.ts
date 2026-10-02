'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';
import { MAX_OVERHEAD_PCT, MAX_SMKK_PCT } from '@/lib/ahsp/types';

export interface ImportAHSPRow {
  ahsp_code: string;
  description: string;
  unit: string;
  sda_category?: string;
  overhead_pct?: number;
  smkk_pct?: number;
  component_type: 'Bahan' | 'Upah' | 'Alat';
  hsd_code: string;
  coefficient: number;
}

export interface ImportResult {
  ok: boolean;
  total: number;
  ahsp_created: number;
  components_added: number;
  errors: { row: number; message: string }[];
}

export async function importAHSPFromRows(rows: ImportAHSPRow[]): Promise<ImportResult> {
  const result: ImportResult = { ok: false, total: rows.length, ahsp_created: 0, components_added: 0, errors: [] };

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ...result, errors: [{ row: 0, message: 'Not authenticated' }] };

    const adminClient = createAdminClient();
    const { data: profile } = await (adminClient.from('profiles') as any).select('org_id').eq('id', user.id).single();
    if (!profile?.org_id) return { ...result, errors: [{ row: 0, message: 'No organization' }] };

    // Group by ahsp_code
    const grouped: Record<string, { header: any; components: ImportAHSPRow[] }> = {};
    rows.forEach((r, idx) => {
      const code = String(r.ahsp_code || '').trim();
      if (!code) { result.errors.push({ row: idx + 1, message: 'ahsp_code kosong' }); return; }
      if (!grouped[code]) {
        grouped[code] = {
          header: {
            ahsp_code: code,
            description: String(r.description || '').trim(),
            unit: String(r.unit || '').trim(),
            sda_category: r.sda_category || null,
            overhead_pct: Math.min(Number(r.overhead_pct) || 10, MAX_OVERHEAD_PCT),
            smkk_pct: Math.min(Number(r.smkk_pct) || 0, MAX_SMKK_PCT),
            regulation_ref: 'SE DJBK No. 47/SE/Dk/2026',
            is_template: true,
          },
          components: [],
        };
      }
      if (r.hsd_code && r.component_type) {
        grouped[code].components.push(r);
      }
    });

    // Fetch all HSD codes untuk mapping hsd_code → hsd_id
    const hsdCodes = [...new Set(rows.map(r => String(r.hsd_code || '').trim()).filter(Boolean))];
    const { data: hsdList } = await (adminClient.from('master_hsd') as any)
      .select('id, code')
      .eq('org_id', profile.org_id)
      .in('code', hsdCodes);

    const hsdMap: Record<string, string> = {};
    (hsdList || []).forEach((h: any) => { hsdMap[h.code] = h.id; });

    // Process each AHSP
    for (const code of Object.keys(grouped)) {
      const group = grouped[code];

      // Upsert AHSP header
      const { data: existing } = await (adminClient.from('master_ahsp') as any)
        .select('id')
        .eq('org_id', profile.org_id)
        .eq('ahsp_code', code)
        .maybeSingle();

      let ahspId: string;
      if (existing) {
        ahspId = existing.id;
        await (adminClient.from('master_ahsp') as any)
          .update({ ...group.header, updated_at: new Date().toISOString() })
          .eq('id', ahspId);
      } else {
        const { data: inserted, error: insErr } = await (adminClient.from('master_ahsp') as any)
          .insert([{ org_id: profile.org_id, ...group.header }])
          .select('id')
          .single();
        if (insErr || !inserted) {
          result.errors.push({ row: 0, message: `[${code}] ${insErr?.message}` });
          continue;
        }
        ahspId = inserted.id;
        result.ahsp_created += 1;
      }

      // Clear existing components (idempotent import)
      await (adminClient.from('ahsp_components') as any).delete().eq('ahsp_id', ahspId);

      // Insert new components
      for (const c of group.components) {
        const hsdId = hsdMap[String(c.hsd_code).trim()];
        if (!hsdId) {
          result.errors.push({ row: 0, message: `[${code}] HSD code "${c.hsd_code}" tidak ditemukan di master_hsd` });
          continue;
        }

        const { error: compErr } = await (adminClient.from('ahsp_components') as any).insert([{
          ahsp_id: ahspId,
          hsd_id: hsdId,
          component_type: c.component_type,
          coefficient: Number(c.coefficient) || 0,
        }]);

        if (compErr) {
          result.errors.push({ row: 0, message: `[${code}] Komponen ${c.hsd_code}: ${compErr.message}` });
        } else {
          result.components_added += 1;
        }
      }
    }

    result.ok = result.errors.length === 0;
    revalidatePath('/calculator');
    return result;

  } catch (err: any) {
    result.errors.push({ row: 0, message: err.message });
    return result;
  }
}