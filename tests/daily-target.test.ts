import { describe, it, expect } from 'vitest';
import {
  defaultDayWeight,
  generateCalendar,
  effectiveWorkHours,
  computeBaselinePerDay,
  computeCapacityPerDay,
  computeWeightedPerDay,
  computeRecoveryPerDay,
  pickFinalTarget,
  buildTaskDailyTargets,
  computeDailyMetrics,
} from '@/lib/tracking/daily-target';
import type { ProjectDailyConfig, TaskDailyInput } from '@/lib/tracking/daily-target-types';

describe('daily-target: defaultDayWeight', () => {
  it('mon-sat: Jumat 0.8, Sabtu 1.2', () => {
    // 2026-10-02 = Jumat
    const friday = new Date(2026, 9, 2);
    expect(defaultDayWeight(friday, 'mon-sat').weight).toBe(0.8);
    // 2026-10-03 = Sabtu
    const saturday = new Date(2026, 9, 3);
    expect(defaultDayWeight(saturday, 'mon-sat').weight).toBe(1.2);
  });

  it('mon-fri: Sabtu 0, bukan workday', () => {
    const saturday = new Date(2026, 9, 3);
    const r = defaultDayWeight(saturday, 'mon-fri');
    expect(r.isWorkDay).toBe(false);
    expect(r.weight).toBe(0);
  });

  it('mon-sun: Minggu workday', () => {
    // 2026-10-04 = Minggu
    const sunday = new Date(2026, 9, 4);
    const r = defaultDayWeight(sunday, 'mon-sun');
    expect(r.isWorkDay).toBe(true);
  });
});

describe('daily-target: generateCalendar', () => {
  it('1 minggu mon-sat menghasilkan 7 entry, 6 workday', () => {
    const start = new Date(2026, 8, 28); // Senin
    const finish = new Date(2026, 9, 4); // Minggu
    const cal = generateCalendar(start, finish, 'mon-sat');
    expect(cal.length).toBe(7);
    expect(cal.filter((d) => d.isWorkDay).length).toBe(6);
  });
});

describe('daily-target: effectiveWorkHours', () => {
  it('8 jam x 85% = 6.8', () => {
    const config: ProjectDailyConfig = {
      projectId: 'x',
      workHoursPerDay: 8,
      efficiencyFactor: 0.85,
      workDaysPattern: 'mon-sat',
    };
    expect(effectiveWorkHours(config)).toBeCloseTo(6.8, 2);
  });
});

describe('daily-target: baseline', () => {
  it('volume 300, 10 hari kerja -> 30/hari', () => {
    const cal = generateCalendar(
      new Date(2026, 8, 28),
      new Date(2026, 9, 9), // 12 hari
      'mon-sat',
    );
    const workDays = cal.filter((d) => d.isWorkDay);
    const map = computeBaselinePerDay(300, workDays);
    const total = Array.from(map.values()).reduce((s, v) => s + v, 0);
    expect(total).toBeCloseTo(300, 2);
    for (const v of map.values()) {
      expect(v).toBeCloseTo(300 / workDays.length, 4);
    }
  });

  it('volume 0 -> empty', () => {
    const map = computeBaselinePerDay(0, []);
    expect(map.size).toBe(0);
  });
});

describe('daily-target: capacity', () => {
  it('2 pekerja x 0.5 unit/jam x 6.8 jam = 6.8 unit/hari', () => {
    const cap = computeCapacityPerDay([
      { resourceId: 'a', units: 2, productivityPerHour: 0.5, workHoursEffective: 6.8 },
    ]);
    expect(cap).toBeCloseTo(6.8, 2);
  });

  it('excavator 1 x 5 unit/jam x 6.8 = 34', () => {
    const cap = computeCapacityPerDay([
      { resourceId: 'e', units: 1, productivityPerHour: 5, workHoursEffective: 6.8 },
    ]);
    expect(cap).toBeCloseTo(34, 2);
  });

  it('multi-resource dijumlah', () => {
    const cap = computeCapacityPerDay([
      { resourceId: 'a', units: 2, productivityPerHour: 0.5, workHoursEffective: 6.8 },
      { resourceId: 'b', units: 1, productivityPerHour: 2, workHoursEffective: 6.8 },
    ]);
    expect(cap).toBeCloseTo(20.4, 2);
  });
});

describe('daily-target: weighted', () => {
  it('Jumat bobot 0.8, Sabtu 1.2 -> Sabtu dapat lebih', () => {
    const cal = generateCalendar(
      new Date(2026, 9, 1), // Kamis
      new Date(2026, 9, 3), // Sabtu
      'mon-sat',
    );
    const map = computeWeightedPerDay(100, cal);
    // 3 hari: Kam 1.0, Jum 0.8, Sab 1.2, total 3.0
    expect(map.get('2026-10-02')).toBeCloseTo((0.8 / 3.0) * 100, 2);
    expect(map.get('2026-10-03')).toBeCloseTo((1.2 / 3.0) * 100, 2);
  });

  it('volume <= 0 -> kosong', () => {
    const map = computeWeightedPerDay(0, []);
    expect(map.size).toBe(0);
  });
});

describe('daily-target: recovery', () => {
  it('remaining dibagi rata ke sisa hari', () => {
    const cal = generateCalendar(
      new Date(2026, 9, 1),
      new Date(2026, 9, 3),
      'mon-sat',
    );
    const map = computeRecoveryPerDay(90, cal);
    for (const v of map.values()) expect(v).toBeCloseTo(30, 4);
  });
});

describe('daily-target: pickFinalTarget', () => {
  it('mode baseline', () => {
    expect(pickFinalTarget(10, 8, 12, 'baseline')).toBe(10);
  });
  it('mode capacity', () => {
    expect(pickFinalTarget(10, 8, 12, 'capacity')).toBe(8);
  });
  it('mode recovery', () => {
    expect(pickFinalTarget(10, 8, 12, 'recovery')).toBe(12);
  });
  it('weighted ambil min(baseline, capacity) kalau capacity < baseline', () => {
    expect(pickFinalTarget(10, 6, 12, 'weighted')).toBe(6);
  });
  it('weighted pakai baseline kalau capacity > baseline', () => {
    expect(pickFinalTarget(10, 15, 12, 'weighted')).toBe(10);
  });
});

describe('daily-target: buildTaskDailyTargets', () => {
  const config: ProjectDailyConfig = {
    projectId: 'p1',
    workHoursPerDay: 8,
    efficiencyFactor: 0.85,
    workDaysPattern: 'mon-sat',
  };

  it('task volume 60 mon-sat 1 minggu -> 6 row, total = volume', () => {
    const cal = generateCalendar(
      new Date(2026, 8, 28),
      new Date(2026, 9, 4),
      'mon-sat',
    );
    const task: TaskDailyInput = {
      taskId: 't1',
      taskCode: 'T1',
      name: 'Test',
      volume: 60,
      volumeUnit: 'm3',
      startDate: '2026-09-28',
      finishDate: '2026-10-04',
      workDays: cal,
      assignments: [],
    };
    const rows = buildTaskDailyTargets(task, config, 'baseline');
    expect(rows.length).toBe(6);
    const total = rows.reduce((s, r) => s + r.targetVolume, 0);
    expect(total).toBeCloseTo(60, 2);
  });

  it('capacity < baseline -> mode weighted pilih capacity', () => {
    const cal = generateCalendar(
      new Date(2026, 8, 28),
      new Date(2026, 9, 4),
      'mon-sat',
    );
    const task: TaskDailyInput = {
      taskId: 't2',
      taskCode: 'T2',
      name: 'Test 2',
      volume: 600,
      volumeUnit: 'm3',
      startDate: '2026-09-28',
      finishDate: '2026-10-04',
      workDays: cal,
      assignments: [
        { resourceId: 'a', units: 2, productivityPerHour: 0.5, workHoursEffective: 6.8 },
      ],
    };
    const rows = buildTaskDailyTargets(task, config, 'weighted');
    for (const r of rows) {
      expect(r.targetVolume).toBeLessThanOrEqual(r.baselineVolume);
    }
  });

  it('tanpa volume -> kosong', () => {
    const task: TaskDailyInput = {
      taskId: 't3',
      taskCode: 'T3',
      name: 'Kosong',
      volume: null,
      volumeUnit: null,
      startDate: null,
      finishDate: null,
      workDays: [],
      assignments: [],
    };
    expect(buildTaskDailyTargets(task, config, 'baseline').length).toBe(0);
  });
});

describe('daily-target: computeDailyMetrics', () => {
  it('DV = actual - target, Efficiency = actual/target x 100', () => {
    const rows = [
      {
        taskId: 't1',
        targetDate: '2026-10-01',
        baselineVolume: 10,
        capacityVolume: 10,
        recoveryVolume: 10,
        targetVolume: 10,
        actualVolume: 12,
        volumeUnit: 'm3',
        source: 'baseline' as const,
      },
      {
        taskId: 't1',
        targetDate: '2026-10-02',
        baselineVolume: 10,
        capacityVolume: 10,
        recoveryVolume: 10,
        targetVolume: 10,
        actualVolume: 5,
        volumeUnit: 'm3',
        source: 'baseline' as const,
      },
    ];
    const metrics = computeDailyMetrics(rows);
    expect(metrics[0].dailyVariance).toBe(2);
    expect(metrics[0].dailyEfficiency).toBeCloseTo(120, 2);
    expect(metrics[1].dailyVariance).toBe(-5);
    expect(metrics[1].dailyEfficiency).toBeCloseTo(50, 2);
  });

  it('target = 0 -> efficiency null', () => {
    const rows = [
      {
        taskId: 't1',
        targetDate: '2026-10-01',
        baselineVolume: 0,
        capacityVolume: 0,
        recoveryVolume: 0,
        targetVolume: 0,
        actualVolume: 5,
        volumeUnit: 'm3',
        source: 'baseline' as const,
      },
    ];
    const metrics = computeDailyMetrics(rows);
    expect(metrics[0].dailyEfficiency).toBeNull();
  });
});