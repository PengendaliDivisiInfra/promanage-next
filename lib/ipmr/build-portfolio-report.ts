import { createAdminClient } from '@/lib/supabase/admin';
import type {
  PortfolioProjectRow,
  PortfolioReportData,
  PortfolioTotals,
} from './types-portfolio';
import { classifySpi, classifyCpi, classifyHealth, computePv } from './evm-utils';

interface ProjectLite {
  id: string;
  name: string;
  code: string | null;
  contract_number: string | null;
  org_id: string;
}

export async function buildPortfolioReport(
  projectIds: string[]
): Promise<PortfolioReportData | null> {
  try {
    if (!projectIds || projectIds.length === 0) {
      return {
        generated_at: new Date().toISOString(),
        period_label: new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
        rows: [],
        totals: {
          project_count: 0,
          total_bac: 0, total_pv: 0, total_ev: 0, total_ac: 0,
          total_sv: 0, total_cv: 0,
          portfolio_spi: null, portfolio_cpi: null,
          spi_valid: false, cpi_valid: false,
        },
        top_risks: [],
      };
    }

    const admin = createAdminClient();

    // Fetch projects
    const { data: projects } = await (admin.from('projects') as any)
      .select('id, name, code, contract_number, org_id')
      .in('id', projectIds);

    if (!projects) return null;
    const projectMap = new Map<string, ProjectLite>();
    (projects as ProjectLite[]).forEach((p) => projectMap.set(p.id, p));

    // Fetch tasks untuk semua project sekaligus
    const { data: tasks } = await (admin.from('tasks') as any)
      .select('project_id, cost, actual_cost, progress_pct, start_date, finish_date, is_summary')
      .in('project_id', projectIds);

    const todayMs = Date.now();
    const rows: PortfolioProjectRow[] = [];

    projectIds.forEach((pid) => {
      const project = projectMap.get(pid);
      if (!project) return;

      const projTasks = ((tasks || []) as any[]).filter((t) => t.project_id === pid);
      const leafTasks = projTasks.filter((t) => !t.is_summary);

      const bac = leafTasks.reduce((s, t) => s + (Number(t.cost) || 0), 0);
      const ev = leafTasks.reduce(
        (s, t) => s + ((Number(t.cost) || 0) * ((Number(t.progress_pct) || 0) / 100)),
        0
      );
      const ac = leafTasks.reduce((s, t) => s + (Number(t.actual_cost) || 0), 0);
      const pv = leafTasks.reduce(
        (s, t) => s + computePv(Number(t.cost) || 0, t.start_date, t.finish_date, todayMs),
        0
      );

      const spiCls = classifySpi(ev, pv, bac);
      const cpiCls = classifyCpi(ev, ac);

      const pvRatio = bac > 0 ? pv / bac : 0;
      const acRatio = bac > 0 ? ac / bac : 0;

      const progressPct = bac > 0
        ? leafTasks.reduce(
            (s, t) => s + ((Number(t.cost) || 0) * (Number(t.progress_pct) || 0)),
            0
          ) / bac
        : 0;

      const health = classifyHealth(progressPct, pvRatio * 100, acRatio, pvRatio);

      rows.push({
        project_id: pid,
        project_name: project.name,
        project_code: project.code || '-',
        contract_number: project.contract_number || null,
        bac, pv, ev, ac,
        sv: ev - pv,
        cv: ev - ac,
        spi: spiCls.valid && spiCls.value !== null ? Number((spiCls.value as number).toFixed(3)) : null,
        cpi: cpiCls.valid && cpiCls.value !== null ? Number((cpiCls.value as number).toFixed(3)) : null,
        spi_valid: spiCls.valid,
        cpi_valid: cpiCls.valid,
        progress_pct: progressPct,
        task_count: leafTasks.length,
        health,
      });
    });

    // Sort by BAC desc
    rows.sort((a, b) => b.bac - a.bac);

    // Totals
    const totalBac = rows.reduce((s, r) => s + r.bac, 0);
    const totalPv = rows.reduce((s, r) => s + r.pv, 0);
    const totalEv = rows.reduce((s, r) => s + r.ev, 0);
    const totalAc = rows.reduce((s, r) => s + r.ac, 0);

    const portSpi = classifySpi(totalEv, totalPv, totalBac);
    const portCpi = classifyCpi(totalEv, totalAc);

    const totals: PortfolioTotals = {
      project_count: rows.length,
      total_bac: totalBac,
      total_pv: totalPv,
      total_ev: totalEv,
      total_ac: totalAc,
      total_sv: totalEv - totalPv,
      total_cv: totalEv - totalAc,
      portfolio_spi: portSpi.valid && portSpi.value !== null ? Number((portSpi.value as number).toFixed(3)) : null,
      portfolio_cpi: portCpi.valid && portCpi.value !== null ? Number((portCpi.value as number).toFixed(3)) : null,
      spi_valid: portSpi.valid,
      cpi_valid: portCpi.valid,
    };

    // Top 5 risks: critical > behind > rest, sorted by SV asc
    const topRisks = rows
      .filter((r) => r.health === 'critical' || r.health === 'behind')
      .sort((a, b) => {
        const sev = (h: string) => (h === 'critical' ? 0 : 1);
        if (sev(a.health) !== sev(b.health)) return sev(a.health) - sev(b.health);
        return a.sv - b.sv;
      })
      .slice(0, 5);

    return {
      generated_at: new Date().toISOString(),
      period_label: new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
      rows,
      totals,
      top_risks: topRisks,
    };
  } catch (err) {
    console.error('[buildPortfolioReport]', err);
    return null;
  }
}