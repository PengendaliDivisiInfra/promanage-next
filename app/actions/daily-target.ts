'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import {
  generateCalendar,
  buildTaskDailyTargets,
  defaultDayWeight,
} from '@/lib/tracking/daily-target';
import type {
  CalendarDay,
  DailyTargetMode,
  ProjectDailyConfig,
  TaskDailyInput,
  WorkDaysPattern,
} from '@/lib/tracking/daily-target-types';

function toLocalIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

export async function computeProjectDailyTargets(
  projectId: string,
  mode: DailyTargetMode = 'baseline',
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const { data: access } = await (supabase as any)
      .from('project_members')
      .select('role')
      .eq('project_id', projectId)
      .eq('user_id', user.id)
      .maybeSingle();
    if (!access) return { ok: false, error: 'Access denied' };

    const { data: project } = await (supabase as any)
      .from('projects')
      .select('id, work_hours_per_day, efficiency_factor, work_days_pattern')
      .eq('id', projectId)
      .single();
    if (!project) return { ok: false, error: 'Project not found' };

    const config: ProjectDailyConfig = {
      projectId,
      workHoursPerDay: Number(project.work_hours_per_day) || 8,
      efficiencyFactor: Number(project.efficiency_factor) || 0.85,
      workDaysPattern: (project.work_days_pattern || 'mon-sat') as WorkDaysPattern,
    };

    const { data: tasks } = await (supabase as any)
      .from('tasks')
      .select('id, task_code, name, volume, volume_unit, start_date, finish_date, is_summary')
      .eq('project_id', projectId)
      .eq('is_summary', false)
      .not('volume', 'is', null)
      .gt('volume', 0);

    if (!tasks || tasks.length === 0) {
      revalidatePath('/tracking/daily');
      return { ok: true, tasks_processed: 0, rows_created: 0 };
    }

    const { data: calRows } = await (supabase as any)
      .from('project_calendar')
      .select('calendar_date, is_work_day, day_weight, is_holiday, is_weather_downtime, notes')
      .eq('project_id', projectId);
    const calendarOverride = new Map<string, CalendarDay>();
    for (const r of (calRows ?? []) as any[]) {
      calendarOverride.set(String(r.calendar_date), {
        date: String(r.calendar_date),
        isWorkDay: Boolean(r.is_work_day),
        dayWeight: Number(r.day_weight),
        isHoliday: Boolean(r.is_holiday),
        isWeatherDowntime: Boolean(r.is_weather_downtime),
        notes: r.notes ?? null,
      });
    }

    const { data: phRows } = await (supabase as any)
      .from('progress_history')
      .select('task_id, recorded_at, volume_actual')
      .eq('project_id', projectId)
      .not('volume_actual', 'is', null);

    const actualByTaskDate = new Map<string, Map<string, number>>();
    for (const p of (phRows ?? []) as any[]) {
      const d = new Date(p.recorded_at);
      const iso = toLocalIsoDate(d);
      const m = actualByTaskDate.get(p.task_id) ?? new Map<string, number>();
      m.set(iso, Number(p.volume_actual));
      actualByTaskDate.set(p.task_id, m);
    }

    const allRows: any[] = [];
    for (const t of tasks as any[]) {
      if (!t.start_date || !t.finish_date) continue;

      let cal = generateCalendar(
        new Date(t.start_date),
        new Date(t.finish_date),
        config.workDaysPattern,
      );
      cal = cal.map((d) => calendarOverride.get(d.date) ?? d);

      const taskInput: TaskDailyInput = {
        taskId: t.id,
        taskCode: t.task_code,
        name: t.name,
        volume: Number(t.volume),
        volumeUnit: t.volume_unit,
        startDate: t.start_date,
        finishDate: t.finish_date,
        workDays: cal,
        assignments: [],
      };

      const actuals = actualByTaskDate.get(t.id) ?? new Map<string, number>();
      const rows = buildTaskDailyTargets(taskInput, config, mode, actuals);

      for (const r of rows) {
        allRows.push({
          project_id: projectId,
          task_id: r.taskId,
          target_date: r.targetDate,
          baseline_volume: r.baselineVolume,
          capacity_volume: r.capacityVolume,
          recovery_volume: r.recoveryVolume,
          target_volume: r.targetVolume,
          actual_volume: r.actualVolume,
          volume_unit: r.volumeUnit,
          source: r.source,
        });
      }
    }

    const BATCH = 500;
    for (let i = 0; i < allRows.length; i += BATCH) {
      const chunk = allRows.slice(i, i + BATCH);
      const { error } = await (supabase as any)
        .from('daily_targets')
        .upsert(chunk, { onConflict: 'task_id,target_date' });
      if (error) return { ok: false, error: error.message };
    }

    revalidatePath('/tracking/daily');
    return {
      ok: true,
      tasks_processed: tasks.length,
      rows_created: allRows.length,
    };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}

export async function getDailyTargetsRange(
  projectId: string,
  fromDate: string,
  toDate: string,
) {
  const supabase = await createClient();
  const { data } = await (supabase as any)
    .from('daily_targets')
    .select('id, task_id, target_date, target_volume, actual_volume, volume_unit, source, tasks(task_code, name, wbs, outline_level, is_summary)')
    .eq('project_id', projectId)
    .gte('target_date', fromDate)
    .lte('target_date', toDate)
    .order('target_date');
  return data ?? [];
}

export async function getProjectDailyConfig(projectId: string) {
  const supabase = await createClient();
  const { data } = await (supabase as any)
    .from('projects')
    .select('work_hours_per_day, efficiency_factor, work_days_pattern')
    .eq('id', projectId)
    .single();
  if (!data) return null;
  return {
    workHoursPerDay: Number(data.work_hours_per_day) || 8,
    efficiencyFactor: Number(data.efficiency_factor) || 0.85,
    workDaysPattern: (data.work_days_pattern || 'mon-sat') as WorkDaysPattern,
  };
}

export async function updateProjectDailyConfig(input: {
  projectId: string;
  workHoursPerDay: number;
  efficiencyFactor: number;
  workDaysPattern: WorkDaysPattern;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not authenticated' };

  const { error } = await (supabase as any)
    .from('projects')
    .update({
      work_hours_per_day: input.workHoursPerDay,
      efficiency_factor: input.efficiencyFactor,
      work_days_pattern: input.workDaysPattern,
    })
    .eq('id', input.projectId);
  if (error) return { ok: false, error: error.message };

  revalidatePath('/tracking/daily');
  return { ok: true };
}

export async function updateActualVolume(targetId: string, volumeActual: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not authenticated' };

  const { error } = await (supabase as any)
    .from('daily_targets')
    .update({ actual_volume: volumeActual })
    .eq('id', targetId);
  if (error) return { ok: false, error: error.message };

  revalidatePath('/tracking/daily');
  return { ok: true };
}