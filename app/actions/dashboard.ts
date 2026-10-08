'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function getDashboardMetrics() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };

    const adminClient = createAdminClient();
    const { data: profile } = await (adminClient.from('profiles') as any).select('org_id, is_super_admin').eq('id', user.id).single();
    const isSuperAdmin = !!(profile as any)?.is_super_admin;
    if (!isSuperAdmin && !profile?.org_id) return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };

    let projQ = adminClient.from('projects').select('id');
    if (!isSuperAdmin) projQ = projQ.eq('org_id', profile.org_id);
    const { data: projects } = await projQ;
    const projectIds = projects?.map((p: any) => p.id) || [];

    if (projectIds.length === 0) return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };

    const { data: tasks } = await (adminClient.from('tasks') as any).select('cost, is_critical').in('project_id', projectIds);

    const totalTasks = tasks?.length || 0;
    const criticalTasks = tasks?.filter((t: any) => t.is_critical).length || 0;
    const totalCost = tasks?.reduce((sum: number, t: any) => sum + (t.cost || 0), 0) || 0;

    return {
      totalProjects: projects?.length || 0,
      totalTasks,
      criticalTasks,
      totalCost,
    };
  } catch (error: any) {
    // Tampilkan pesan error asli agar bisa dibaca di Cloudflare Logs
    console.error("Gagal mengambil metrik dashboard:", error.message || error);
    return { totalProjects: 0, totalTasks: 0, criticalTasks: 0, totalCost: 0 };
  }
}

// ============================================================
// Session 27 — Dashboard Project Stats (progress + deadline + members)
// ============================================================
export interface ProjectDashboardStats {
  progress_pct: number;
  task_count: number;
  deadline: string | null;
  members: string[];  // initials
  total_rab: number;
  total_rap: number;
  total_lap: number;
}

export async function getProjectsDashboardStats(
  projectIds: string[]
): Promise<Record<string, ProjectDashboardStats>> {
  try {
    if (!projectIds || projectIds.length === 0) return {};

    const adminClient = createAdminClient();

    const { data: tasks } = await (adminClient.from('tasks') as any)
      .select('project_id, progress_pct, cost, rap_override, actual_cost')
      .in('project_id', projectIds);

    const { data: projs } = await (adminClient.from('projects') as any)
      .select('id, project_finish')
      .in('id', projectIds);

    const { data: members } = await (adminClient.from('project_members') as any)
      .select('project_id, user_id, profiles:user_id(full_name, email)')
      .in('project_id', projectIds);

    const taskMap: Record<string, { sum: number; count: number; rab: number; rap: number; lap: number }> = {};
    (tasks || []).forEach((t: any) => {
      const pid = t.project_id;
      if (!taskMap[pid]) taskMap[pid] = { sum: 0, count: 0, rab: 0, rap: 0, lap: 0 };
      taskMap[pid].sum += Number(t.progress_pct || 0);
      taskMap[pid].count += 1;
      taskMap[pid].rab += Number(t.cost || 0);
      taskMap[pid].rap += Number(t.rap_override || t.cost || 0);
      taskMap[pid].lap += Number(t.actual_cost || 0);
    });

    const deadlineMap: Record<string, string | null> = {};
    (projs || []).forEach((p: any) => {
      deadlineMap[p.id] = p.project_finish || null;
    });

    const memberMap: Record<string, string[]> = {};
    (members || []).forEach((m: any) => {
      const pid = m.project_id;
      const prof = m.profiles;
      const name = prof?.full_name || prof?.email || '?';
      const parts = String(name).trim().split(/\s+/);
      const initials = parts.length >= 2
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : name.slice(0, 2).toUpperCase();
      if (!memberMap[pid]) memberMap[pid] = [];
      if (memberMap[pid].length < 5) memberMap[pid].push(initials);
    });

    const result: Record<string, ProjectDashboardStats> = {};
    projectIds.forEach((pid) => {
      const t = taskMap[pid] || { sum: 0, count: 0, rab: 0, rap: 0, lap: 0 };
      result[pid] = {
        progress_pct: t.count > 0 ? Math.round(t.sum / t.count) : 0,
        task_count: t.count,
        deadline: deadlineMap[pid] || null,
        members: memberMap[pid] || [],
        total_rab: t.rab,
        total_rap: t.rap,
        total_lap: t.lap,
      };
    });

    return result;
  } catch (err) {
    console.error('[getProjectsDashboardStats]', err);
    return {};
  }
}
// ============================================================
// Session 39 (Batch C) -- Dashboard Premium data
// ============================================================

export interface ProjectHealthItem {
  project_id: string;
  name: string;
  health: 'not_started' | 'on_track' | 'behind' | 'critical';
  progress_pct: number;
  expected_pct: number;
  deadline: string | null;
}

export interface ProjectHealthSummary {
  not_started: number;
  on_track: number;
  behind: number;
  critical: number;
  items: ProjectHealthItem[];
}

export async function getProjectHealth(projectIds: string[]): Promise<ProjectHealthSummary> {
  const empty: ProjectHealthSummary = { not_started: 0, on_track: 0, behind: 0, critical: 0, items: [] };
  try {
    if (!projectIds || projectIds.length === 0) return empty;
    const adminClient = createAdminClient();

    const { data: projs } = await (adminClient.from('projects') as any)
      .select('id, name, project_finish, created_at')
      .in('id', projectIds);

    const { data: tasks } = await (adminClient.from('tasks') as any)
      .select('project_id, progress_pct, cost, actual_cost, start_date, finish_date')
      .in('project_id', projectIds);

    const agg: Record<string, {
      sum: number;
      count: number;
      minStart: number | null;
      totalCost: number;
      totalEv: number;
      totalAc: number;
    }> = {};

    (tasks || []).forEach((t: any) => {
      const pid = t.project_id;
      if (!agg[pid]) agg[pid] = { sum: 0, count: 0, minStart: null, totalCost: 0, totalEv: 0, totalAc: 0 };
      const cost = Number(t.cost) || 0;
      const pct = Number(t.progress_pct) || 0;
      agg[pid].sum += pct;
      agg[pid].count += 1;
      agg[pid].totalCost += cost;
      agg[pid].totalEv += cost * pct / 100;
      agg[pid].totalAc += Number(t.actual_cost) || 0;
      if (t.start_date) {
        const ts = new Date(t.start_date).getTime();
        if (agg[pid].minStart === null || ts < (agg[pid].minStart as number)) agg[pid].minStart = ts;
      }
    });

    const today = Date.now();
    const items: ProjectHealthItem[] = [];
    let notStarted = 0, onTrack = 0, behind = 0, critical = 0;

    (projs || []).forEach((p: any) => {
      const a = agg[p.id] || { sum: 0, count: 0, minStart: null, totalCost: 0, totalEv: 0, totalAc: 0 };
      const progress = a.count > 0 ? Math.round(a.sum / a.count) : 0;

      // Grace period: proyek baru (< 30 hari sejak created) atau task
      // belum mulai (minStart > today) atau belum ada aktivitas = not_started
      const createdTs = p.created_at ? new Date(p.created_at).getTime() : null;
      const daysSinceCreated = createdTs ? (today - createdTs) / (1000 * 60 * 60 * 24) : 999;
      const taskNotStarted = a.minStart !== null && a.minStart > today;
      const hasNoActivity = progress === 0 && a.totalAc === 0 && a.totalEv === 0;

      // Expected progress
      let expected = 0;
      const finishTs = p.project_finish ? new Date(p.project_finish).getTime() : null;
      if (a.minStart !== null && finishTs !== null) {
        const total = finishTs - a.minStart;
        if (total > 0) {
          const elapsed = today - a.minStart;
          expected = Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
        }
      } else if (finishTs !== null && today > finishTs && progress < 100) {
        expected = 100;
      }

      // Hitung PV/BAC ratio untuk early-stage detection (konsisten dengan SPI guard)
      let pvForRatio = 0;
      let bacForRatio = 0;
      let acForRatio = 0;
      (tasks || []).forEach((t: any) => {
        if (t.project_id !== p.id) return;
        const cost = Number(t.cost) || 0;
        bacForRatio += cost;
        acForRatio += Number(t.actual_cost) || 0;
        if (t.start_date && t.finish_date) {
          const s = new Date(t.start_date).getTime();
          const f = new Date(t.finish_date).getTime();
          if (today >= f) pvForRatio += cost;
          else if (today > s) {
            const total = f - s;
            const elapsed = today - s;
            pvForRatio += cost * (elapsed / Math.max(1, total));
          }
        }
      });
      const pvRatioHealth = bacForRatio > 0 ? pvForRatio / bacForRatio : 0;
      const acRatioHealth = bacForRatio > 0 ? acForRatio / bacForRatio : 0;
      // Early-stage per PMI: proyek belum bisa dievaluasi kalau:
      //  - schedule masih 10% pertama DAN progress masih 5%
      //  - ATAU PV baru < 5% BAC (baru mulai)
      //  - ATAU AC baru < 5% BAC (data entry actual cost belum lengkap)
      const isEarlyStage =
        (expected <= 10 && progress <= 5) ||
        pvRatioHealth < 0.05 ||
        acRatioHealth < 0.05;

      let health: ProjectHealthItem['health'];
      if (taskNotStarted || (daysSinceCreated < 30 && hasNoActivity) || isEarlyStage) {
        health = 'not_started';
      } else if (finishTs !== null && today > finishTs && progress < 100) {
        health = 'critical';
      } else if (progress < expected - 15) {
        health = 'critical';
      } else if (progress < expected - 5) {
        health = 'behind';
      } else {
        health = 'on_track';
      }

      if (health === 'not_started') notStarted++;
      else if (health === 'on_track') onTrack++;
      else if (health === 'behind') behind++;
      else critical++;

      items.push({
        project_id: p.id,
        name: p.name || 'Untitled',
        health,
        progress_pct: progress,
        expected_pct: expected,
        deadline: p.project_finish || null,
      });
    });

    return { not_started: notStarted, on_track: onTrack, behind, critical, items };
  } catch (err) {
    console.error('[getProjectHealth]', err);
    return empty;
  }
}

// ----

export interface TopTaskItem {
  id: string;
  name: string;
  project_name: string;
  start_date: string | null;
  finish_date: string | null;
  progress_pct: number;
}

export async function getTopTasks(projectIds: string[], limit = 8): Promise<TopTaskItem[]> {
  try {
    if (!projectIds || projectIds.length === 0) return [];
    const adminClient = createAdminClient();

    const { data: tasks } = await (adminClient.from('tasks') as any)
      .select('id, name, project_id, start_date, finish_date, progress_pct')
      .in('project_id', projectIds)
      .not('start_date', 'is', null)
      .not('finish_date', 'is', null)
      .order('start_date', { ascending: true })
      .limit(limit);

    const { data: projs } = await (adminClient.from('projects') as any)
      .select('id, name')
      .in('id', projectIds);

    const projMap: Record<string, string> = {};
    (projs || []).forEach((p: any) => { projMap[p.id] = p.name || 'Untitled'; });

    return (tasks || []).map((t: any) => ({
      id: t.id,
      name: t.name || 'Task',
      project_name: projMap[t.project_id] || '-',
      start_date: t.start_date,
      finish_date: t.finish_date,
      progress_pct: Number(t.progress_pct || 0),
    }));
  } catch (err) {
    console.error('[getTopTasks]', err);
    return [];
  }
}

// ----

export interface ActivityItem {
  id: string;
  type: 'created' | 'updated';
  title: string;
  project_name: string;
  ts: string;
}

export async function getRecentActivity(projectIds: string[], limit = 8): Promise<ActivityItem[]> {
  try {
    if (!projectIds || projectIds.length === 0) return [];
    const adminClient = createAdminClient();

    const { data: tasks } = await (adminClient.from('tasks') as any)
      .select('id, name, project_id, created_at, updated_at')
      .in('project_id', projectIds)
      .order('updated_at', { ascending: false })
      .limit(limit * 2);

    const { data: projs } = await (adminClient.from('projects') as any)
      .select('id, name')
      .in('id', projectIds);

    const projMap: Record<string, string> = {};
    (projs || []).forEach((p: any) => { projMap[p.id] = p.name || 'Untitled'; });

    const items: ActivityItem[] = [];
    (tasks || []).forEach((t: any) => {
      const created = t.created_at ? new Date(t.created_at).getTime() : 0;
      const updated = t.updated_at ? new Date(t.updated_at).getTime() : 0;
      const isNew = created && updated && Math.abs(updated - created) < 60000;
      items.push({
        id: t.id + '-' + (isNew ? 'c' : 'u'),
        type: isNew ? 'created' : 'updated',
        title: t.name || 'Task',
        project_name: projMap[t.project_id] || '-',
        ts: new Date(Math.max(created, updated) || Date.now()).toISOString(),
      });
    });

    items.sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime());
    return items.slice(0, limit);
  } catch (err) {
    console.error('[getRecentActivity]', err);
    return [];
  }
}

// ----

function detectContradiction(
  spiValid: boolean,
  spi: number | null,
  cpiValid: boolean,
  cpi: number | null
): 'late_but_efficient' | null {
  if (!spiValid || !cpiValid) return null;
  if (spi === null || cpi === null) return null;
  // PMI/ANSI: proyek yang telat parah (SPI < 0.7) TIDAK MUNGKIN
  // efisiensi biaya tak wajar (CPI > 1.5) -- indikasi AC belum lengkap
  // atau progress over-claimed.
  if (spi < 0.7 && cpi > 1.5) return 'late_but_efficient';
  return null;
}
export interface EvmTrendData {
  labels: string[];
  spi: (number | null)[];
  cpi: (number | null)[];
  current_spi: number | null;
  current_cpi: number | null;
  spi_valid: boolean;
  spi_reason: string | null;
  cpi_valid: boolean;
  cpi_reason: string | null;
  ac_ratio: number;
  pv_ratio: number;
  data_quality: 'ok' | 'partial' | 'incomplete';
  is_estimated: boolean;
  source: 'snapshots' | 'estimate';  contradiction: 'late_but_efficient' | null;
}

function monthKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return y + '-' + m;
}

const CPI_MIN_AC_RATIO = 0.20;
const SPI_MIN_PV_RATIO = 0.05;
const CPI_OUTLIER_HIGH = 1.5;
const CPI_OUTLIER_LOW = 0.33;

function classifyCpi(ev: number, ac: number): {
  valid: boolean;
  value: number | null;
  reason: string | null;
  acRatio: number;
} {
  const acRatio = ev > 0 ? ac / ev : 0;
  if (ac === 0) return { valid: false, value: null, reason: 'no_actual_cost', acRatio };
  if (ev === 0) return { valid: false, value: null, reason: 'no_earned_value', acRatio };
  if (acRatio < CPI_MIN_AC_RATIO) {
    return { valid: false, value: null, reason: 'insufficient_actual_cost', acRatio };
  }
  const raw = ev / ac;
  if (raw > CPI_OUTLIER_HIGH || raw < CPI_OUTLIER_LOW) {
    return { valid: true, value: raw, reason: 'outlier', acRatio };
  }
  return { valid: true, value: raw, reason: null, acRatio };
}

function classifySpi(ev: number, pv: number, bac: number): {
  valid: boolean;
  value: number | null;
  reason: string | null;
  pvRatio: number;
} {
  const pvRatio = bac > 0 ? pv / bac : 0;
  if (bac === 0) return { valid: false, value: null, reason: 'no_budget', pvRatio };
  if (pv === 0) return { valid: false, value: null, reason: 'no_planned_value', pvRatio };
  if (pvRatio < SPI_MIN_PV_RATIO) {
    return { valid: false, value: null, reason: 'early_stage', pvRatio };
  }
  return { valid: true, value: ev / pv, reason: null, pvRatio };
}

function emptyTrend(labels: string[]): EvmTrendData {
  return {
    labels,
    spi: labels.map(() => null),
    cpi: labels.map(() => null),
    current_spi: null,
    current_cpi: null,
    spi_valid: false,
    spi_reason: 'no_data',
    cpi_valid: false,
    cpi_reason: 'no_data',
    ac_ratio: 0,
    pv_ratio: 0,
    data_quality: 'incomplete',
    is_estimated: true,
    source: 'estimate',
    contradiction: null,
  };
}

export async function getEvmTrend(projectIds: string[], months = 6): Promise<EvmTrendData> {
  const now = new Date();
  const labels: string[] = [];
  const keys: string[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }));
    keys.push(monthKey(d));
  }

  try {
    if (!projectIds || projectIds.length === 0) return emptyTrend(labels);
    const adminClient = createAdminClient();

    // ---------- 1. Snapshot historis ----------
    let snapshots: any[] | null = null;
    try {
      const { data } = await (adminClient.from('evm_snapshots') as any)
        .select('project_id, month_key, ev, pv, ac, spi, cpi')
        .in('project_id', projectIds)
        .in('month_key', keys);
      snapshots = data || null;
    } catch (_e) {
      snapshots = null;
    }

    if (snapshots && snapshots.length > 0) {
      const byMonth: Record<string, { ev: number; pv: number; ac: number }> = {};
      keys.forEach((k) => { byMonth[k] = { ev: 0, pv: 0, ac: 0 }; });
      snapshots.forEach((s: any) => {
        if (!byMonth[s.month_key]) return;
        byMonth[s.month_key].ev += Number(s.ev || 0);
        byMonth[s.month_key].pv += Number(s.pv || 0);
        byMonth[s.month_key].ac += Number(s.ac || 0);
      });

      // Query BAC (total cost semua task) -- BUKAN max(pv)!
      const { data: bacAgg } = await (adminClient.from('tasks') as any)
        .select('cost')
        .in('project_id', projectIds);
      const bac = (bacAgg || []).reduce((s: number, t: any) => s + (Number(t.cost) || 0), 0);
      const spiArr: (number | null)[] = [];
      const cpiArr: (number | null)[] = [];
      let lastSpi: number | null = null;
      let lastCpi: number | null = null;
      let lastSpiValid = false;
      let lastCpiValid = false;
      let lastSpiReason: string | null = 'no_data';
      let lastCpiReason: string | null = 'no_data';
      let lastAcRatio = 0;
      let lastPvRatio = 0;

      keys.forEach((k) => {
        const a = byMonth[k];
        if (a.ev === 0 && a.pv === 0 && a.ac === 0) {
          spiArr.push(null);
          cpiArr.push(null);
          return;
        }
        const spiCls = classifySpi(a.ev, a.pv, bac);
        const cpiCls = classifyCpi(a.ev, a.ac);
        spiArr.push(spiCls.valid && spiCls.value !== null ? Number((spiCls.value as number).toFixed(3)) : null);
        cpiArr.push(cpiCls.valid && cpiCls.value !== null ? Number((cpiCls.value as number).toFixed(3)) : null);
        lastSpi = spiCls.value;
        lastCpi = cpiCls.value;
        lastSpiValid = spiCls.valid;
        lastCpiValid = cpiCls.valid;
        lastSpiReason = spiCls.reason;
        lastCpiReason = cpiCls.reason;
        lastAcRatio = cpiCls.acRatio;
        lastPvRatio = spiCls.pvRatio;
      });

      const snapshotCount = keys.filter((k) => {
        const a = byMonth[k];
        return a.ev > 0 || a.pv > 0;
      }).length;
      const quality: 'ok' | 'partial' | 'incomplete' = !lastSpiValid
        ? 'incomplete'
        : snapshotCount >= 3
        ? 'ok'
        : 'partial';

      return {
        labels,
        spi: spiArr,
        cpi: cpiArr,
        current_spi: lastSpi !== null ? Number((lastSpi as number).toFixed(3)) : null,
        current_cpi: lastCpi !== null ? Number((lastCpi as number).toFixed(3)) : null,
        spi_valid: lastSpiValid,
        spi_reason: lastSpiReason,
        cpi_valid: lastCpiValid,
        cpi_reason: lastCpiReason,
        ac_ratio: lastAcRatio,
        pv_ratio: lastPvRatio,
        data_quality: quality,
        is_estimated: false,
        source: 'snapshots',
        contradiction: detectContradiction(lastSpiValid, lastSpi, lastCpiValid, lastCpi),
      };
    }

    // ---------- 2. Fallback: estimasi dari task ----------
    const { data: tasks } = await (adminClient.from('tasks') as any)
      .select('cost, actual_cost, progress_pct, start_date, finish_date')
      .in('project_id', projectIds);

    if (!tasks || tasks.length === 0) return emptyTrend(labels);

    const bac = tasks.reduce((s: number, t: any) => s + (Number(t.cost) || 0), 0);
    const ev = tasks.reduce((s: number, t: any) => s + (Number(t.cost) || 0) * (Number(t.progress_pct) || 0) / 100, 0);
    const ac = tasks.reduce((s: number, t: any) => s + (Number(t.actual_cost) || 0), 0);

    const today = new Date();
    let pv = 0;
    tasks.forEach((t: any) => {
      if (!t.start_date || !t.finish_date) return;
      const start = new Date(t.start_date);
      const finish = new Date(t.finish_date);
      if (today >= finish) pv += (Number(t.cost) || 0);
      else if (today > start) {
        const totalDays = (finish.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
        const elapsedDays = (today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
        pv += (Number(t.cost) || 0) * (elapsedDays / Math.max(1, totalDays));
      }
    });

    const spiCls = classifySpi(ev, pv, bac);
    const cpiCls = classifyCpi(ev, ac);

    const spiArr: (number | null)[] = [];
    const cpiArr: (number | null)[] = [];

    if (spiCls.valid && spiCls.value !== null) {
      const spiNow: number = spiCls.value;
      for (let i = 0; i < months; i++) {
        const raw = months === 1 ? 1 : i / (months - 1);
        const k = Math.pow(raw, 1.8);
        spiArr.push(Number((1 + (spiNow - 1) * k).toFixed(3)));
      }
    } else {
      for (let i = 0; i < months; i++) spiArr.push(null);
    }

    if (cpiCls.valid && cpiCls.value !== null) {
      const cpiNow: number = cpiCls.value;
      for (let i = 0; i < months; i++) {
        const raw = months === 1 ? 1 : i / (months - 1);
        const k = Math.pow(raw, 1.8);
        cpiArr.push(Number((1 + (cpiNow - 1) * k).toFixed(3)));
      }
    } else {
      for (let i = 0; i < months; i++) cpiArr.push(null);
    }

    return {
      labels,
      spi: spiArr,
      cpi: cpiArr,
      current_spi: spiCls.value !== null ? Number((spiCls.value as number).toFixed(3)) : null,
      current_cpi: cpiCls.value !== null ? Number((cpiCls.value as number).toFixed(3)) : null,
      spi_valid: spiCls.valid,
      spi_reason: spiCls.reason,
      cpi_valid: cpiCls.valid,
      cpi_reason: cpiCls.reason,
      ac_ratio: cpiCls.acRatio,
      pv_ratio: spiCls.pvRatio,
      data_quality: spiCls.valid ? 'partial' : 'incomplete',
      is_estimated: true,
      source: 'estimate',
      contradiction: detectContradiction(spiCls.valid, spiCls.value, cpiCls.valid, cpiCls.value),
    };
  } catch (err) {
    console.error('[getEvmTrend]', err);
    return emptyTrend(labels);
  }
}

export async function recordEvmSnapshot(projectIds: string[]): Promise<{ ok: boolean; count: number }> {
  try {
    if (!projectIds || projectIds.length === 0) return { ok: false, count: 0 };
    const adminClient = createAdminClient();
    const now = new Date();
    const key = monthKey(now);

    const { data: tasks } = await (adminClient.from('tasks') as any)
      .select('project_id, cost, actual_cost, progress_pct, start_date, finish_date')
      .in('project_id', projectIds);

    if (!tasks || tasks.length === 0) return { ok: false, count: 0 };

    const perProj: Record<string, { cost: number; ac: number; ev: number; pv: number }> = {};
    tasks.forEach((t: any) => {
      const pid = t.project_id;
      if (!perProj[pid]) perProj[pid] = { cost: 0, ac: 0, ev: 0, pv: 0 };
      perProj[pid].cost += Number(t.cost) || 0;
      perProj[pid].ac += Number(t.actual_cost) || 0;
      perProj[pid].ev += (Number(t.cost) || 0) * (Number(t.progress_pct) || 0) / 100;

      if (t.start_date && t.finish_date) {
        const start = new Date(t.start_date);
        const finish = new Date(t.finish_date);
        if (now >= finish) perProj[pid].pv += Number(t.cost) || 0;
        else if (now > start) {
          const totalDays = (finish.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
          const elapsedDays = (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
          perProj[pid].pv += (Number(t.cost) || 0) * (elapsedDays / Math.max(1, totalDays));
        }
      }
    });

    const rows = Object.entries(perProj).map(([pid, a]) => {
      const spiCls = classifySpi(a.ev, a.pv, a.cost);
      const cpiCls = classifyCpi(a.ev, a.ac);
      return {
        project_id: pid,
        month_key: key,
        ev: a.ev,
        pv: a.pv,
        ac: a.ac,
        spi: spiCls.valid && spiCls.value !== null ? spiCls.value : 1,
        cpi: cpiCls.valid && cpiCls.value !== null ? cpiCls.value : null,
        updated_at: new Date().toISOString(),
      };
    });

    if (rows.length === 0) return { ok: false, count: 0 };

    const { error } = await (adminClient.from('evm_snapshots') as any)
      .upsert(rows, { onConflict: 'project_id,month_key' });

    if (error) {
      console.error('[recordEvmSnapshot] upsert gagal:', error.message);
      return { ok: false, count: 0 };
    }

    try {
      const { revalidatePath } = await import('next/cache');
      revalidatePath('/dashboard');
      revalidatePath('/reports/portfolio');
    } catch {}

    console.info('[recordEvmSnapshot] OK:', rows.length, 'project snapshots for', key);
    return { ok: true, count: rows.length };
  } catch (err) {
    console.warn('[recordEvmSnapshot]', err);
    return { ok: false, count: 0 };
  }
}