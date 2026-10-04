// ============================================================
// RAB Generator — Fetch data + build RabData (LIVE dari assignments)
// ============================================================
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { RabData, RabItem, ResourceItem, ResourceSummary } from './types';
import { assertProjectAccess } from '@/lib/auth/project-access';

export async function buildRabData(projectId: string): Promise<RabData | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const access = await assertProjectAccess(user.id, projectId, 'member');
  if (!access.ok) {
    console.error('[buildRabData] access denied:', access.error, '| user:', user.id, '| project:', projectId);
    return null;
  }

  const admin = createAdminClient();

  // 1. Project + company info
  const { data: project, error: projErr } = await (admin.from('projects') as any)
    .select('*')
    .eq('id', projectId)
    .single();
  if (!project) {
    console.error('[buildRabData] project not found:', projErr?.message, '| projectId:', projectId);
    return null;
  }

  // 2. Tasks dengan AHSP + volume (kolom: wbs, bukan wbs_code)
  const { data: tasks } = await (admin.from('tasks') as any)
    .select(`
      id, task_code, name, outline_level, is_summary, wbs,
      volume, volume_unit, ahsp_id,
      ahsp:master_ahsp(id, ahsp_code, description, unit, overhead_pct, smkk_pct)
    `)
    .eq('project_id', projectId)
    .order('wbs', { ascending: true })
    .order('task_code', { ascending: true });

  const taskList = tasks || [];
  const taskIds = taskList.map((t: any) => t.id);

  // 3. Assignments per task (LIVE cost)
  let assignments: any[] = [];
  if (taskIds.length > 0) {
    const { data } = await (admin.from('assignments') as any)
      .select(`
        task_id, units,
        resource:resources(id, code, name, category, unit, std_rate, hsd_id)
      `)
      .in('task_id', taskIds);
    assignments = data || [];
  }

  // Group by task_id
  const assignByTask: Record<string, any[]> = {};
  assignments.forEach((a: any) => {
    if (!assignByTask[a.task_id]) assignByTask[a.task_id] = [];
    assignByTask[a.task_id].push(a);
  });

  // 4. Build RabItem per task (subtotal = SUM dari assignments)
  const items: RabItem[] = [];
  let totalRab = 0;

  taskList.forEach((t: any) => {
    const taskAssigns = assignByTask[t.id] || [];
    const totalCost = taskAssigns.reduce(
      (s: number, a: any) => s + (Number(a.units) || 0) * (Number(a.resource?.std_rate) || 0),
      0,
    );

    const volume = Number(t.volume) || 0;
    const unitPrice = volume > 0 ? totalCost / volume : 0;
    const subtotal = t.is_summary ? 0 : totalCost;

    items.push({
      wbs_code: t.wbs || t.task_code || '',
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

  // 5. Resource rollup dari assignments
  const resourceMap: Record<string, ResourceItem> = {};
  assignments.forEach((a: any) => {
    const r = a.resource;
    if (!r) return;
    const key = r.code || r.id;
    const qty = Number(a.units) || 0;
    const price = Number(r.std_rate) || 0;

    if (!resourceMap[key]) {
      resourceMap[key] = {
        hsd_code: r.code || r.id,
        hsd_name: r.name || r.code || '-',
        unit: r.unit || '-',
        category: r.category || 'Bahan',
        total_qty: 0,
        unit_price: price,
        subtotal: 0,
      };
    }
    resourceMap[key].total_qty += qty;
    resourceMap[key].subtotal += qty * price;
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

  // 6. Overhead & SMKK (dari master_ahsp aggregate atau default)
  const overheadPct = Number(project.overhead_pct) || 10;
  const smkkPct = Number(project.smkk_pct) || 0;
  const totalOverhead = (totalRab * overheadPct) / 100;
  const totalSmkk = (totalRab * smkkPct) / 100;
  const grandTotal = totalRab + totalOverhead + totalSmkk;

  // 7. AHSP summary (group per ahsp_code)
  const ahspMap: Record<string, { code: string; desc: string | null; unit: string | null; task_count: number; total_volume: number; total_cost: number }> = {};
  taskList.forEach((t: any) => {
    if (!t.ahsp?.ahsp_code || t.is_summary) return;
    const key = t.ahsp.ahsp_code;
    if (!ahspMap[key]) {
      ahspMap[key] = {
        code: key,
        desc: t.ahsp.description || null,
        unit: t.ahsp.unit || null,
        task_count: 0,
        total_volume: 0,
        total_cost: 0,
      };
    }
    const taskAssigns = assignByTask[t.id] || [];
    const taskCost = taskAssigns.reduce(
      (s: number, a: any) => s + (Number(a.units) || 0) * (Number(a.resource?.std_rate) || 0),
      0,
    );
    ahspMap[key].task_count += 1;
    ahspMap[key].total_volume += Number(t.volume) || 0;
    ahspMap[key].total_cost += taskCost;
  });
  const ahspSummary = Object.values(ahspMap).sort((a, b) => a.code.localeCompare(b.code));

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
    ahsp_summary: ahspSummary,
    total_rab: totalRab,
    overhead_pct: overheadPct,
    smkk_pct: smkkPct,
    total_overhead: totalOverhead,
    total_smkk: totalSmkk,
    grand_total: grandTotal,
    generated_at: new Date().toISOString(),
  };
}