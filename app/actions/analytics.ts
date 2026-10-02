'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface SCurveData {
  labels: string[];
  pv: number[]; // Planned Value
  ev: number[]; // Earned Value
  ac: number[]; // Actual Cost
}

export async function getSCurveData(projectId: string): Promise<SCurveData> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { labels: [], pv: [], ev: [], ac: [] };

  const adminClient = createAdminClient();
  
  // 1. Fetch tasks dengan data biaya dan tanggal
  const { data: tasks, error } = await (adminClient
    .from('tasks') as any)
    .select('cost, actual_cost, progress_pct, start_date, finish_date')
    .eq('project_id', projectId)
    .not('start_date', 'is', null)
    .not('finish_date', 'is', null);

  if (error || !tasks || tasks.length === 0) {
    return { labels: [], pv: [], ev: [], ac: [] };
  }

  // 2. Tentukan rentang tanggal proyek
  let minDate = new Date(tasks[0].start_date);
  let maxDate = new Date(tasks[0].finish_date);

  tasks.forEach((t: any) => {
    const start = new Date(t.start_date);
    const finish = new Date(t.finish_date);
    if (start < minDate) minDate = start;
    if (finish > maxDate) maxDate = finish;
  });

  // 3. Buat label per minggu
  const labels: string[] = [];
  const pv: number[] = [];
  const ev: number[] = [];
  const ac: number[] = [];

  let current = new Date(minDate);
  let cumulativePV = 0;
  let cumulativeEV = 0;
  let cumulativeAC = 0;

  while (current <= maxDate) {
    const weekEnd = new Date(current);
    weekEnd.setDate(weekEnd.getDate() + 6); // Akhir minggu

    // Hitung Planned Value (PV) untuk minggu ini
    let weeklyPV = 0;
    let weeklyEV = 0;
    let weeklyAC = 0;

    tasks.forEach((t: any) => {
      const tStart = new Date(t.start_date);
      const tFinish = new Date(t.finish_date);
      const durationDays = Math.max(1, (tFinish.getTime() - tStart.getTime()) / (1000 * 60 * 60 * 24));
      const costPerDay = t.cost / durationDays;

      // Cek apakah task ini aktif di minggu ini
      if (tStart <= weekEnd && tFinish >= current) {
        // Hitung berapa hari task aktif di minggu ini
        const overlapStart = tStart > current ? tStart : current;
        const overlapEnd = tFinish < weekEnd ? tFinish : weekEnd;
        const overlapDays = Math.max(0, (overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 60 * 60 * 24));
        
        weeklyPV += costPerDay * overlapDays;
      }

      // EV dan AC dihitung berdasarkan progress saat ini (simple approach)
      // Untuk EV, kita asumsikan progress linear terhadap waktu untuk demo ini
      // Di dunia nyata, ini butuh tabel history progress
      weeklyEV += (t.cost * (t.progress_pct / 100)) / (durationDays / 7);
      weeklyAC += (t.actual_cost || 0) / (durationDays / 7);
    });

    cumulativePV += weeklyPV;
    cumulativeEV += weeklyEV;
    cumulativeAC += weeklyAC;

    labels.push(weekEnd.toISOString().split('T')[0]);
    pv.push(Math.round(cumulativePV));
    ev.push(Math.round(cumulativeEV));
    ac.push(Math.round(cumulativeAC));

    current.setDate(current.getDate() + 7); // Lanjut ke minggu berikutnya
  }

  return { labels, pv, ev, ac };
}