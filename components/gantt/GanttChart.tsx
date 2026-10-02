'use client';

import { useMemo, useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  getDatesInRange,
  daysBetween,
  formatDateLabel,
  formatTooltipDate,
  ZOOM_CONFIG,
  type ZoomLevel,
} from '@/lib/gantt/date-utils';

// ============================================================================
// TYPES
// ============================================================================
interface GanttTask {
  id: string;
  task_code: string;
  name: string;
  wbs: string | null;
  outline_level: number | null;
  duration_days: number | null;
  start_date: string | null;
  finish_date: string | null;
  is_critical: boolean | null;
  is_summary: boolean | null;
  is_milestone: boolean | null;
  progress_pct: number | null;
  dependencies: string[] | null;
}

interface GanttChartProps {
  tasks: GanttTask[];
  projectStartDate: string;
}

const ROW_HEIGHT = 40;

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export function GanttChart({ tasks, projectStartDate }: GanttChartProps) {
  const [zoom, setZoom] = useState<ZoomLevel>('day');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { dayWidth } = ZOOM_CONFIG[zoom];

  // Hitung rentang tanggal
  const { minDate, dates, totalWidth, todayX } = useMemo(() => {
    let min = new Date(projectStartDate);
    let max = new Date(projectStartDate);

    tasks.forEach((t) => {
      if (t.start_date && new Date(t.start_date) < min) min = new Date(t.start_date);
      if (t.finish_date && new Date(t.finish_date) > max) max = new Date(t.finish_date);
    });

    // Padding kiri & kanan
    min.setDate(min.getDate() - 3);
    max.setDate(max.getDate() + 3);

    const allDates = getDatesInRange(
      min.toISOString().split('T')[0],
      max.toISOString().split('T')[0]
    );

    const width = allDates.length * dayWidth;

    // Today line X position
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOffset = daysBetween(min, today);
    const todayX = todayOffset * dayWidth;

    return { minDate: min, dates: allDates, totalWidth: width, todayX };
  }, [tasks, projectStartDate, dayWidth]);

  // Auto-scroll ke today saat pertama kali render
  useEffect(() => {
    if (scrollRef.current && todayX > 0) {
      scrollRef.current.scrollLeft = Math.max(0, todayX - 300);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollToToday = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: Math.max(0, todayX - 300), behavior: 'smooth' });
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500 border rounded-lg bg-white">
        Belum ada task untuk ditampilkan di Gantt Chart.
      </div>
    );
  }

  const selectedTask = tasks.find((t) => t.id === selectedId);

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Zoom:</span>
          <div className="inline-flex rounded-md border">
            {(['day', 'week', 'month'] as ZoomLevel[]).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setZoom(level)}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium transition-colors',
                  zoom === level
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50',
                  level === 'day' && 'rounded-l-md',
                  level === 'month' && 'rounded-r-md',
                  level !== 'day' && level !== 'month' && 'border-x'
                )}
              >
                {ZOOM_CONFIG[level].label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Legend */}
          <div className="hidden md:flex items-center gap-3 text-[10px] text-gray-600">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-blue-500"></span> Summary
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-green-500"></span> Normal
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-red-500"></span> Kritis
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-purple-500 rotate-45"></span> Milestone
            </span>
          </div>

          <Button variant="outline" size="sm" onClick={scrollToToday}>
            <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
            Hari Ini
          </Button>
        </div>
      </div>

      {/* Gantt Container */}
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
        <div
          ref={scrollRef}
          className="overflow-auto"
          style={{ maxHeight: '700px' }}
        >
          <div
            className="relative"
            style={{ width: 256 + totalWidth, minWidth: '100%' }}
          >
            {/* HEADER */}
            <div className="flex sticky top-0 z-30 bg-gray-50 border-b">
              <div className="w-64 min-w-[256px] border-r p-2 font-semibold text-xs sticky left-0 bg-gray-50 z-40">
                Task
              </div>
              <div className="flex" style={{ width: totalWidth }}>
                {dates.map((date, i) => {
                  const label = formatDateLabel(date, zoom);
                  const isToday =
                    new Date().toDateString() === date.toDateString();
                  return (
                    <div
                      key={i}
                      className={cn(
                        'border-r border-gray-200 text-center text-[10px] py-2 text-gray-600 flex-shrink-0',
                        isToday && 'bg-red-100 font-bold text-red-700'
                      )}
                      style={{ width: dayWidth, minWidth: dayWidth }}
                    >
                      {label}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* BODY */}
            <div className="flex">
              {/* LEFT: Task List */}
              <div className="w-64 min-w-[256px] border-r bg-white sticky left-0 z-20">
                {tasks.map((task) => {
                  const isSum = task.is_summary;
                  const isCrit = task.is_critical && !isSum;
                  const isSelected = selectedId === task.id;
                  return (
                    <div
                      key={task.id}
                      onClick={() => setSelectedId(task.id === selectedId ? null : task.id)}
                      className={cn(
                        'h-10 border-b flex items-center px-2 text-[11px] gap-1 cursor-pointer transition-colors',
                        isSum && 'font-semibold bg-blue-50/60',
                        isCrit && 'text-red-700 bg-red-50/40',
                        isSelected && 'ring-2 ring-blue-400 ring-inset'
                      )}
                      style={{
                        paddingLeft: `${((task.outline_level || 1) - 1) * 8 + 8}px`,
                      }}
                      title={task.name}
                    >
                      {isSum && <span className="text-xs">📁</span>}
                      {task.is_milestone && <span className="text-xs">💎</span>}
                      <span className="font-mono text-[10px] text-blue-600 flex-shrink-0">
                        {task.task_code}
                      </span>
                      <span className="truncate">{task.name}</span>
                    </div>
                  );
                })}
              </div>

              {/* RIGHT: Timeline */}
              <div className="relative" style={{ width: totalWidth }}>
                {/* Grid vertical lines */}
                <div className="absolute inset-0 flex pointer-events-none">
                  {dates.map((date, i) => {
                    const isToday = new Date().toDateString() === date.toDateString();
                    return (
                      <div
                        key={i}
                        className={cn(
                          'border-r flex-shrink-0',
                          isToday ? 'border-red-300' : 'border-gray-100'
                        )}
                        style={{ width: dayWidth, minWidth: dayWidth }}
                      />
                    );
                  })}
                </div>

                {/* Task Rows with Bars */}
                {tasks.map((task, idx) => {
                  const isSum = task.is_summary;
                  const isCrit = task.is_critical && !isSum;
                  const isMilestone = task.is_milestone;
                  const isSelected = selectedId === task.id;

                  let barColor = 'bg-green-500';
                  if (isSum) barColor = 'bg-blue-500';
                  if (isCrit) barColor = 'bg-red-500';
                  if (isMilestone) barColor = 'bg-purple-500';

                  return (
                    <div
                      key={task.id}
                      className={cn(
                        'h-10 border-b relative',
                        isSelected && 'bg-blue-50/30'
                      )}
                    >
                      {task.start_date && task.finish_date && (
                        <TaskBar
                          startDate={task.start_date!}
                          finishDate={task.finish_date!}
                          minDate={minDate}
                          dayWidth={dayWidth}
                          barColor={barColor}
                          progress={task.progress_pct || 0}
                          isMilestone={isMilestone}
                          isSelected={isSelected}
                          tooltip={`${task.task_code} — ${task.name}\n${formatTooltipDate(new Date(task.start_date!))} → ${formatTooltipDate(new Date(task.finish_date))} (${task.duration_days}d)`}
                          onClick={() => setSelectedId(task.id === selectedId ? null : task.id)}
                        />
                      )}
                    </div>
                  );
                })}

                {/* Dependency Lines (SVG) */}
                <svg
                  className="absolute top-0 pointer-events-none z-10"
                  width={totalWidth}
                  height={tasks.length * ROW_HEIGHT}
                  style={{ left: 0 }}
                >
                  <defs>
                    <marker
                      id="gantt-arrow"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
                    </marker>
                  </defs>
                  {tasks.map((task, idx) => {
                    if (!task.dependencies || task.dependencies.length === 0) return null;
                    if (!task.start_date) return null;

                    return task.dependencies.map((depCode) => {
                      const depIdx = tasks.findIndex((t) => t.task_code === depCode);
                      if (depIdx === -1) return null;
                      const dep = tasks[depIdx];
                      if (!dep.finish_date) return null;

                      // FS dependency: dari finish(dep) ke start(task)
                      const fromX = daysBetween(minDate, new Date(dep.finish_date!)) * dayWidth + dayWidth;
                      const fromY = depIdx * ROW_HEIGHT + ROW_HEIGHT / 2;
                      const toX = daysBetween(minDate, new Date(task.start_date!)) * dayWidth;
                      const toY = idx * ROW_HEIGHT + ROW_HEIGHT / 2;

                      // Elbow path
                      const elbowX = fromX + 8;
                      const path = `M ${fromX} ${fromY} L ${elbowX} ${fromY} L ${elbowX} ${toY} L ${toX} ${toY}`;

                      return (
                        <path
                          key={`${depCode}-${task.id}`}
                          d={path}
                          stroke="#94a3b8"
                          strokeWidth={1}
                          strokeDasharray="3 2"
                          fill="none"
                          markerEnd="url(#gantt-arrow)"
                        />
                      );
                    });
                  })}
                </svg>

                {/* Today Line */}
                {todayX >= 0 && todayX <= totalWidth && (
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-20 pointer-events-none"
                    style={{ left: todayX }}
                  >
                    <div className="absolute -top-0 -left-6 bg-red-500 text-white text-[9px] px-1 rounded shadow">
                      Hari Ini
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Task Detail */}
      {selectedTask && (
        <div className="border rounded-lg bg-blue-50 p-4 text-sm space-y-1">
          <div className="flex items-center justify-between">
            <div className="font-semibold text-blue-900">
              {selectedTask.task_code} — {selectedTask.name}
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="text-xs text-gray-500 hover:text-gray-800"
            >
              Tutup
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-gray-500">WBS:</span>{' '}
              <span className="font-mono">{selectedTask.wbs || '-'}</span>
            </div>
            <div>
              <span className="text-gray-500">Durasi:</span>{' '}
              <span className="font-mono">{selectedTask.duration_days || 0}d</span>
            </div>
            <div>
              <span className="text-gray-500">Start:</span>{' '}
              <span className="font-mono">
                {selectedTask.start_date
                  ? formatTooltipDate(new Date(selectedTask.start_date))
                  : '-'}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Finish:</span>{' '}
              <span className="font-mono">
                {selectedTask.finish_date
                  ? formatTooltipDate(new Date(selectedTask.finish_date))
                  : '-'}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Progress:</span>{' '}
              <span className="font-mono">{selectedTask.progress_pct || 0}%</span>
            </div>
            <div>
              <span className="text-gray-500">Kritis:</span>{' '}
              <span
                className={cn(
                  'font-semibold',
                  selectedTask.is_critical ? 'text-red-600' : 'text-gray-600'
                )}
              >
                {selectedTask.is_critical ? 'Ya' : 'Tidak'}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-gray-500">Dependencies:</span>{' '}
              <span className="font-mono">
                {selectedTask.dependencies && selectedTask.dependencies.length > 0
                  ? selectedTask.dependencies.join(', ')
                  : '-'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// TASK BAR COMPONENT
// ============================================================================
interface TaskBarProps {
  startDate: string;
  finishDate: string;
  minDate: Date;
  dayWidth: number;
  barColor: string;
  progress: number;
  isMilestone: boolean | null;
  isSelected: boolean;
  tooltip: string;
  onClick: () => void;
}

function TaskBar({
  startDate,
  finishDate,
  minDate,
  dayWidth,
  barColor,
  progress,
  isMilestone,
  isSelected,
  tooltip,
  onClick,
}: TaskBarProps) {
  const start = new Date(startDate);
  const end = new Date(finishDate);
  const startOffset = daysBetween(minDate, start);
  const duration = Math.max(1, daysBetween(start, end) + 1);

  const left = startOffset * dayWidth;
  const width = duration * dayWidth;

  // Milestone: render sebagai diamond
  if (isMilestone) {
    const size = 14;
    return (
      <div
        title={tooltip}
        onClick={onClick}
        className={cn(
          'absolute top-1/2 cursor-pointer transition-transform hover:scale-110',
          isSelected && 'ring-2 ring-blue-400 rounded'
        )}
        style={{
          left: left - size / 2,
          top: '50%',
          transform: 'translateY(-50%) rotate(45deg)',
          width: size,
          height: size,
          backgroundColor: barColor.replace('bg-', '').includes('purple')
            ? '#a855f7'
            : '#a855f7',
        }}
      />
    );
  }

  return (
    <div
      title={tooltip}
      onClick={onClick}
      className={cn(
        'absolute top-1/2 -translate-y-1/2 h-5 rounded cursor-pointer transition-all hover:brightness-110',
        barColor,
        isSelected && 'ring-2 ring-blue-400 shadow-lg'
      )}
      style={{ left, width: Math.max(width, dayWidth) }}
    >
      {/* Progress overlay */}
      <div
        className="h-full bg-black/30 rounded-l"
        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
      />
      {/* Label jika cukup lebar */}
      {width >= 60 && (
        <span className="absolute inset-0 flex items-center px-2 text-[10px] font-semibold text-white truncate">
          {progress > 0 ? `${progress}%` : ''}
        </span>
      )}
    </div>
  );
}