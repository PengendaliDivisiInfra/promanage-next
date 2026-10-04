'use client';

import { useMemo, useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ZoomIn, ZoomOut, Calendar as CalendarIcon, Folder, Diamond } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { updateTask } from '@/app/actions/tasks';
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

interface DragState {
  taskId: string;
  startX: number;
  deltaDays: number;
  origStart: string;
  origFinish: string;
  isDragging: boolean;
}

const ROW_HEIGHT = 40;
const DRAG_THRESHOLD = 3; // px sebelum dianggap drag (bukan klik)

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export function GanttChart({ tasks, projectStartDate }: GanttChartProps) {
  const [zoom, setZoom] = useState<ZoomLevel>('day');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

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

  // ==========================================================================
  // DRAG HANDLERS (Fase 4.A1)
  // ==========================================================================
  const handleBarMouseDown = useCallback(
    (e: React.MouseEvent, task: GanttTask) => {
      // Summary task tidak bisa di-drag
      if (task.is_summary) return;
      if (!task.start_date || !task.finish_date) return;

      e.preventDefault();
      e.stopPropagation();

      setDragState({
        taskId: task.id,
        startX: e.clientX,
        deltaDays: 0,
        origStart: task.start_date,
        origFinish: task.finish_date,
        isDragging: false,
      });
    },
    []
  );

  useEffect(() => {
    if (!dragState) return;

    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - dragState.startX;
      const days = Math.round(dx / dayWidth);
      const isDragging = Math.abs(dx) > DRAG_THRESHOLD;
      setDragState((prev) =>
        prev ? { ...prev, deltaDays: days, isDragging } : null
      );
    };

    const onUp = async () => {
      const current = dragState;
      setDragState(null);

      // Kalau bukan drag (klik biasa) -> skip save
      if (!current.isDragging || current.deltaDays === 0) return;

      // Compute new dates
      const origStart = new Date(current.origStart);
      const origFinish = new Date(current.origFinish);
      const newStart = new Date(origStart);
      newStart.setDate(newStart.getDate() + current.deltaDays);
      const newFinish = new Date(origFinish);
      newFinish.setDate(newFinish.getDate() + current.deltaDays);

      const newStartStr = newStart.toISOString().split('T')[0];
      const newFinishStr = newFinish.toISOString().split('T')[0];

      setSavingIds((prev) => new Set(prev).add(current.taskId));

      try {
        const res = await updateTask(current.taskId, {
          start_date: newStartStr,
          finish_date: newFinishStr,
          schedule_mode: 'manual',
        });

        if (res.ok) {
          const sign = current.deltaDays > 0 ? '+' : '';
          toast.success(
            `Task digeser ${sign}${current.deltaDays} hari (mode: manual)`
          );
          router.refresh();
        } else {
          toast.error(`Gagal menyimpan: ${res.error}`);
        }
      } catch (err) {
        console.error('[drag-save]', err);
        toast.error('Gagal menyimpan perubahan');
      } finally {
        setSavingIds((prev) => {
          const next = new Set(prev);
          next.delete(current.taskId);
          return next;
        });
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDragState(null);
        toast.info('Drag dibatalkan');
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('keydown', onKey);
    };
  }, [dragState, dayWidth, router]);

  const scrollToToday = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        left: Math.max(0, todayX - 300),
        behavior: 'smooth',
      });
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
          {/* Drag hint */}
          <span className="hidden md:inline text-[10px] text-gray-400 italic">
            Klik &amp; drag task bar untuk menggeser tanggal
          </span>

          {/* Legend */}
          <div className="hidden lg:flex items-center gap-3 text-[10px] text-gray-600">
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
              <span className="w-3 h-3 rounded bg-purple-500 rotate-45"></span>{' '}
              Milestone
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
                  const isBeingDragged =
                    dragState?.taskId === task.id && dragState.isDragging;
                  const isSaving = savingIds.has(task.id);

                  return (
                    <div
                      key={task.id}
                      onClick={() =>
                        setSelectedId(task.id === selectedId ? null : task.id)
                      }
                      className={cn(
                        'h-10 border-b flex items-center px-2 text-[11px] gap-1 cursor-pointer transition-colors',
                        isSum && 'font-semibold bg-blue-50/60',
                        isCrit && 'text-red-700 bg-red-50/40',
                        isSelected && 'ring-2 ring-blue-400 ring-inset',
                        isBeingDragged && 'bg-yellow-100/60',
                        isSaving && 'opacity-50'
                      )}
                      style={{
                        paddingLeft: `${((task.outline_level || 1) - 1) * 8 + 8}px`,
                      }}
                      title={task.name}
                    >
                      {isSum && (
                        <Folder className="w-3 h-3 text-blue-600 flex-shrink-0" />
                      )}
                      {task.is_milestone && (
                        <Diamond className="w-3 h-3 text-purple-600 flex-shrink-0" />
                      )}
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
                    const isToday =
                      new Date().toDateString() === date.toDateString();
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
                  const isBeingDragged =
                    dragState?.taskId === task.id && dragState.isDragging;
                  const isSaving = savingIds.has(task.id);

                  const dragOffsetPx = isBeingDragged
                    ? dragState!.deltaDays * dayWidth
                    : 0;

                  let barColor = 'bg-green-500';
                  if (isSum) barColor = 'bg-blue-500';
                  if (isCrit) barColor = 'bg-red-500';
                  if (isMilestone) barColor = 'bg-purple-500';

                  return (
                    <div
                      key={task.id}
                      className={cn(
                        'h-10 border-b relative',
                        isSelected && 'bg-blue-50/30',
                        isBeingDragged && 'bg-yellow-50/40'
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
                          isSummary={isSum}
                          isSelected={isSelected}
                          isDragging={isBeingDragged}
                          isSaving={isSaving}
                          dragOffsetPx={dragOffsetPx}
                          tooltip={`${task.task_code} - ${task.name}\n${formatTooltipDate(
                            new Date(task.start_date!)
                          )} -> ${formatTooltipDate(
                            new Date(task.finish_date)
                          )} (${task.duration_days}d)`}
                          onMouseDown={(e) => handleBarMouseDown(e, task)}
                          onClick={() =>
                            setSelectedId(
                              task.id === selectedId ? null : task.id
                            )
                          }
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
                    if (!task.dependencies || task.dependencies.length === 0)
                      return null;
                    if (!task.start_date) return null;
                    // Sembunyikan dependency lines saat task ini sedang di-drag
                    if (dragState?.taskId === task.id && dragState.isDragging)
                      return null;

                    return task.dependencies.map((depCode) => {
                      const depIdx = tasks.findIndex(
                        (t) => t.task_code === depCode
                      );
                      if (depIdx === -1) return null;
                      const dep = tasks[depIdx];
                      if (!dep.finish_date) return null;

                      // FS dependency: dari finish(dep) ke start(task)
                      const fromX =
                        daysBetween(minDate, new Date(dep.finish_date!)) *
                          dayWidth +
                        dayWidth;
                      const fromY = depIdx * ROW_HEIGHT + ROW_HEIGHT / 2;
                      const toX =
                        daysBetween(minDate, new Date(task.start_date!)) *
                        dayWidth;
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
              {selectedTask.task_code} - {selectedTask.name}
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
              <span className="font-mono">
                {selectedTask.duration_days || 0}d
              </span>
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
              <span className="font-mono">
                {selectedTask.progress_pct || 0}%
              </span>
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
                {selectedTask.dependencies &&
                selectedTask.dependencies.length > 0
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
  isSummary: boolean | null;
  isSelected: boolean;
  isDragging: boolean;
  isSaving: boolean;
  dragOffsetPx: number;
  tooltip: string;
  onMouseDown: (e: React.MouseEvent) => void;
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
  isSummary,
  isSelected,
  isDragging,
  isSaving,
  dragOffsetPx,
  tooltip,
  onMouseDown,
  onClick,
}: TaskBarProps) {
  const start = new Date(startDate);
  const end = new Date(finishDate);
  const startOffset = daysBetween(minDate, start);
  const duration = Math.max(1, daysBetween(start, end) + 1);

  const left = startOffset * dayWidth;
  const width = duration * dayWidth;

  // Cursor: grab default, grabbing saat drag, not-allowed untuk summary
  const cursor = isSummary ? 'not-allowed' : isDragging ? 'grabbing' : 'grab';

  // Milestone: render sebagai diamond
  if (isMilestone) {
    const size = 14;
    return (
      <div
        title={tooltip}
        onMouseDown={onMouseDown}
        onClick={onClick}
        className={cn(
          'absolute top-1/2 transition-transform hover:scale-110',
          isSelected && 'ring-2 ring-blue-400 rounded',
          isDragging && 'shadow-2xl',
          isSaving && 'opacity-50'
        )}
        style={{
          left: left - size / 2 + dragOffsetPx,
          top: '50%',
          transform: 'translateY(-50%) rotate(45deg)',
          width: size,
          height: size,
          backgroundColor: '#a855f7',
          cursor,
        }}
      />
    );
  }

  return (
    <div
      title={tooltip}
      onMouseDown={onMouseDown}
      onClick={onClick}
      className={cn(
        'absolute top-1/2 -translate-y-1/2 h-5 rounded transition-all hover:brightness-110',
        barColor,
        isSelected && 'ring-2 ring-blue-400',
        isDragging && 'shadow-2xl z-30 opacity-90',
        isSaving && 'opacity-50'
      )}
      style={{
        left: left + dragOffsetPx,
        width: Math.max(width, dayWidth),
        cursor,
      }}
    >
      {/* Progress overlay */}
      <div
        className="h-full bg-black/30 rounded-l"
        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
      />
      {/* Label jika cukup lebar */}
      {width >= 60 && (
        <span className="absolute inset-0 flex items-center px-2 text-[10px] font-semibold text-white truncate pointer-events-none">
          {progress > 0 ? `${progress}%` : ''}
        </span>
      )}
    </div>
  );
}