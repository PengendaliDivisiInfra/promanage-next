// ============================================================
// RAB Generator — Fetch data + build RabData
// ============================================================
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { RabData, RabItem, ResourceItem, ResourceSummary } from './types';
import { assertProjectAccess } from '@/lib/auth/project-access';

/**
 * Ambil semua data yang dibutuhkan untuk generate RAB PDF.
 */
export async function buildRabData(projectId: string): Promise<RabData | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // Verify access
  const access = await assertProjectAccess(user.id, projectId, 'member');
  if (!access.ok) return null;

  const admin = createAdminClient();

  // 1. Get project + company info
  const { data: project } = await (admin.from('projects') as any)
    .select('*')
    .eq('id', projectId)
    .single();
  if (!project) return null;

  // 2. Get tasks dengan AHSP + volume
  const { data: tasks } = await (admin.from('tasks') as any)
    .select(`
      id, task_code, name, outline_level, is_summary, wbs_code,
      volume, volume_unit, ahsp_id,
      ahsp:master_ahsp(
        id, ahsp_code, description, unit, overhead_pct, smkk_pct
      )
    `)
    .eq('project_id', projectId)
    .order('sort_order', { ascending: true });

  // 3. Get task_resources rollup untuk harga satuan + resources
  const { data: resources } = await (admin.from('task_resources') as any)
    .select(`
      task_id, hsd_id, coefficient, volume, total_native, total_normalized,
      hsd:master_hsd(code, name, unit, category, base_price, actual_price)
    `)
    .eq('project_id', projectId);

  // Build task_resources map by task_id
  const resourcesByTask: Record<string, any[]> = {};
  (resources || []).forEach((r: any) => {
    if (!resourcesByTask[r.task_id]) resourcesByTask[r.task_id] = [];
    resourcesByTask[r.task_id].push(r);
  });

  // 4. Build RabItem list dengan harga satuan per task
  const items: RabItem[] = [];
  let totalRab = 0;

  (tasks || []).forEach((t: any) => {
    const taskResources = resourcesByTask[t.id] || [];
    const unitPrice = taskResources.reduce((s: number, r: any) => {
      const price = Number(r.hsd?.actual_price) || Number(r.hsd?.base_price) || 0;
      return s + (Number(r.total_normalized) || 0) * price;
    }, 0);

    const volume = Number(t.volume) || 0;
    const subtotal = t.is_summary ? 0 : volume * unitPrice;

    items.push({
      wbs_code: t.wbs_code || t.task_code || '',
      task_name: t.name || '',
      ahsp_code: t.ahsp?.ahsp_code || null,
      ahsp_description: t.ahsp?.description || null,
      unit: t.ahsp?.unit || null,
      volume,
      volume_unit: t.volume_unit || null,
      unit_price: unitPrice,
      subtotal,
      outline_level: Number(t.outline_level) || 0,
      is_summary: Boolean(t.is_summary),
    });

    if (!t.is_summary) totalRab += subtotal;
  });

  // 5. Build resource summary (rollup dari task_resources)
  const resourceMap: Record<string, ResourceItem> = {};
  (resources || []).forEach((r: any) => {
    if (!r.hsd) return;
    const code = r.hsd.code;
    const price = Number(r.hsd.actual_price) || Number(r.hsd.base_price) || 0;
    const qty = Number(r.total_normalized) || 0;

    if (!resourceMap[code]) {
      resourceMap[code] = {
        hsd_code: code,
        hsd_name: r.hsd.name || code,
        unit: r.hsd.unit || '-',
        category: r.hsd.category || 'Bahan',
        total_qty: 0,
        unit_price: price,
        subtotal: 0,
      };
    }
    resourceMap[code].total_qty += qty;
    resourceMap[code].subtotal += qty * price;
  });

  const allResources = Object.values(resourceMap);
  const upah = allResources.filter((r) => r.category === 'Upah');
  const bahan = allResources.filter((r) => r.category === 'Bahan');
  const alat = allResources.filter((r) => r.category === 'Alat');

  const resourceSummary: ResourceSummary = {
    upah: upah.sort((a, b) => a.hsd_code.localeCompare(b.hsd_code)),
    bahan: bahan.sort((a, b) => a.hsd_code.localeCompare(b.hsd_code)),
    alat: alat.sort((a, b) => a.hsd_code.localeCompare(b.hsd_code)),
    total_upah: upah.reduce((s, r) => s + r.subtotal, 0),
    total_bahan: bahan.reduce((s, r) => s + r.subtotal, 0),
    total_alat: alat.reduce((s, r) => s + r.subtotal, 0),
    grand_total: 0,
  };
  resourceSummary.grand_total =
    resourceSummary.total_upah + resourceSummary.total_bahan + resourceSummary.total_alat;

  // 6. Overhead & SMKK
  const overheadPct = 10;
  const smkkPct = 0;
  const totalOverhead = (totalRab * overheadPct) / 100;
  const totalSmkk = (totalRab * smkkPct) / 100;
  const grandTotal = totalRab + totalOverhead + totalSmkk;

  return {
    project: {
      id: project.id,
      name: project.name,
      code: project.code,
      location: project.location,
      contract_number: project.contract_number,
      contract_date: project.contract_date,
      contract_value: project.contract_value,
      owner_name: project.owner_name,
      owner_address: project.owner_address,
      owner_contact: project.owner_contact,
    },
    company: {
      name: project.company_name,
      address: project.company_address,
      phone: project.company_phone,
      email: project.company_email,
      logo_url: project.company_logo_url,
    },
    items,
    resources: resourceSummary,
    total_rab: totalRab,
    overhead_pct: overheadPct,
    smkk_pct: smkkPct,
    total_overhead: totalOverhead,
    total_smkk: totalSmkk,
    grand_total: grandTotal,
    generated_at: new Date().toISOString(),
  };
}