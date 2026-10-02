'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface EVMMetrics {
  bac: number;      // Budget at Completion
  pv: number;       // Planned Value
  ev: number;       // Earned Value
  ac: number;       // Actual Cost
  spi: number;      // Schedule Performance Index
  cpi: number;      // Cost Performance Index
  eac: number;      // Estimate at Completion
  vac: number;      // Variance at Completion
  status: 'On Track' | 'Behind Schedule' | 'Ahead of Schedule' | 'Over Budget' | 'Under Budget' | 'No Data';
}

export async function getEVMMetrics(projectId: string): Promise<EVMMetrics> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { bac: 0, pv: 0, ev: 0, ac: 0, spi: 0, cpi: 0, eac: 0, vac: 0, status: 'No Data' };

  const adminClient = createAdminClient();
  
  const { data: tasks, error } = await (adminClient
    .from('tasks') as any)
    .select('cost, actual_cost, progress_pct, start_date, finish_date')
    .eq('project_id', projectId);

  if (error || !tasks || tasks.length === 0) {
    return { bac: 0, pv: 0, ev: 0, ac: 0, spi: 0, cpi: 0, eac: 0, vac: 0, status: 'No Data' };
  }

  // 1. Hitung BAC (Total Anggaran)
  const bac = tasks.reduce((sum: number, t: any) => sum + (t.cost || 0), 0);

  // 2. Hitung EV (Earned Value berdasarkan progress aktual)
  const ev = tasks.reduce((sum: number, t: any) => {
    return sum + ((t.cost || 0) * ((t.progress_pct || 0) / 100));
  }, 0);

  // 3. Hitung AC (Actual Cost)
  const ac = tasks.reduce((sum: number, t: any) => sum + (t.actual_cost || 0), 0);

  // 4. Hitung PV (Planned Value - berapa yang seharusnya sudah dikerjakan sampai hari ini)
  const today = new Date();
  let pv = 0;
  
  tasks.forEach((t: any) => {
    if (!t.start_date || !t.finish_date) return;
    const start = new Date(t.start_date);
    const finish = new Date(t.finish_date);
    
    if (today >= finish) {
      // Task seharusnya sudah 100% selesai
      pv += (t.cost || 0);
    } else if (today > start) {
      // Task sedang berjalan, hitung proporsi waktu
      const totalDays = (finish.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
      const elapsedDays = (today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
      pv += (t.cost || 0) * (elapsedDays / Math.max(1, totalDays));
    }
  });

  // 5. Hitung Indeks & Perkiraan
  const spi = pv > 0 ? ev / pv : 1;
  const cpi = ac > 0 ? ev / ac : 1;
  const eac = cpi > 0 ? bac / cpi : bac;
  const vac = bac - eac;

  // 6. Tentukan Status
  let status: EVMMetrics['status'] = 'On Track';
  if (spi < 0.95) status = 'Behind Schedule';
  else if (spi > 1.05) status = 'Ahead of Schedule';
  
  if (cpi < 0.95) status = 'Over Budget';
  else if (cpi > 1.05) status = 'Under Budget';

  return { bac, pv, ev, ac, spi, cpi, eac, vac, status };
}