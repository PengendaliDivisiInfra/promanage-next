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

function computeEacVariants(
  bac: number, ev: number, ac: number,
  spi: number | null, cpi: number | null
): { eac: number | null; etc: number | null; vac: number | null; method: string } {
  // Primary: BAC / CPI kalau CPI valid & > 0
  if (cpi !== null && cpi > 0) {
    const eac = bac / cpi;
    return {
      eac,
      etc: eac - ac,
      vac: bac - eac,
      method: 'BAC / CPI',
    };
  }
  // Fallback: atypical (AC + BAC - EV) -- selalu valid
  const eacAtypical = ac + (bac - ev);
  return {
    eac: eacAtypical,
    etc: eacAtypical - ac,
    vac: bac - eacAtypical,
    method: 'AC + (BAC - EV)',
  };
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
          portfolio_eac: null, portfolio_etc: null, portfolio_vac: null,
          portfolio_eac_method: 'BAC / CPI',
        },
        top_risks: [],
      };
    }

    const admin = createAdminClient();

    const { data: projects } = await (admin.from('projects') as any)
      .select('id, name, code, contract_number, org_id')
      .in('id', projectIds);

    if (!projects) return null;
    const projectMap = new Map<string, ProjectLite>();
    (projects as ProjectLite[]).forEach((p) => projectMap.set(p.id, p));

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

      const spiVal = spiCls.valid && spiCls.value !== null ? (spiCls.value as number) : null;
      const cpiVal = cpiCls.valid && cpiCls.value !== null ? (cpiCls.value as number) : null;

      const pvRatio = bac > 0 ? pv / bac : 0;
      const acRatio = bac > 0 ? ac / bac : 0;

      const progressPct = bac > 0
        ? leafTasks.reduce(
            (s, t) => s + ((Number(t.cost) || 0) * (Number(t.progress_pct) || 0)),
            0
          ) / bac
        : 0;

      const health = classifyHealth(progressPct, pvRatio * 100, acRatio, pvRatio);

      const eacResult = computeEacVariants(bac, ev, ac, spiVal, cpiVal);

      rows.push({
        project_id: pid,
        project_name: project.name,
        project_code: project.code || '-',
        contract_number: project.contract_number || null,
        bac, pv, ev, ac,
        sv: ev - pv,
        cv: ev - ac,
        spi: spiVal !== null ? Number(spiVal.toFixed(3)) : null,
        cpi: cpiVal !== null ? Number(cpiVal.toFixed(3)) : null,
        spi_valid: spiCls.valid,
        cpi_valid: cpiCls.valid,
        eac: eacResult.eac,
        etc: eacResult.etc,
        vac: eacResult.vac,
        eac_method: eacResult.method,
        progress_pct: progressPct,
        task_count: leafTasks.length,
        health,
      });
    });

    rows.sort((a, b) => b.bac - a.bac);

    const totalBac = rows.reduce((s, r) => s + r.bac, 0);
    const totalPv = rows.reduce((s, r) => s + r.pv, 0);
    const totalEv = rows.reduce((s, r) => s + r.ev, 0);
    const totalAc = rows.reduce((s, r) => s + r.ac, 0);

    const portSpi = classifySpi(totalEv, totalPv, totalBac);
    const portCpi = classifyCpi(totalEv, totalAc);

    // Portfolio EAC = sum of project EACs (best estimate konsolidasi)
    const portfolioEac = rows.reduce((s, r) => s + (r.eac || 0), 0);
    const portfolioEtc = portfolioEac - totalAc;
    const portfolioVac = totalBac - portfolioEac;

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
      portfolio_eac: portfolioEac,
      portfolio_etc: portfolioEtc,
      portfolio_vac: portfolioVac,
      portfolio_eac_method: 'Sum of project EAC',
    };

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