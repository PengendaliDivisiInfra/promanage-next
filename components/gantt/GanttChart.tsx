'use client';

import { useMemo } from 'react';
import { getDatesInRange, formatDateShort } from '@/lib/gantt/date-utils';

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
  progress_pct: number | null;
}

interface GanttChartProps {
  tasks: GanttTask[];
  projectStartDate: string;
}

export function GanttChart({ tasks, projectStartDate }: GanttChartProps) {
  const { minDate, maxDate, dates } = useMemo(() => {
    let min = new Date(projectStartDate);
    let max = new Date(projectStartDate);

    tasks.forEach((t: any) => {
      if (t.start_date && new Date(t.start_date) < min) min = new Date(t.start_date);
      if (t.finish_date && new Date(t.finish_date) > max) max = new Date(t.finish_date);
    });

    min.setDate(min.getDate() - 7);
    max.setDate(max.getDate() + 7);

    return {
      minDate: min,
      maxDate: max,
      dates: getDatesInRange(min.toISOString().split('T')[0], max.toISOString().split('T')[0])
    };
  }, [tasks, projectStartDate]);

  if (tasks.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500 border rounded-lg">
        Belum ada task untuk ditampilkan di Gantt Chart.
      </div>
    );
  }

  const DAY_WIDTH = 30;
  const totalWidth = dates.length * DAY_WIDTH;

  return (
    <div className="border rounded-lg overflow-hidden bg-white shadow-sm flex flex-col h-[600px]">
      <div className="flex border-b bg-gray-50 sticky top-0 z-10">
        <div className="w-64 min-w-[256px] border-r p-2 font-semibold text-sm bg-gray-100">
          Task
        </div>
        <div className="flex-1 overflow-x-auto relative">
          <div className="flex" style={{ width: totalWidth }}>
            {dates.map((date, i) => (
              <div 
                key={i} 
                className="border-r text-center text-[10px] py-1 text-gray-500"
                style={{ width: DAY_WIDTH, minWidth: DAY_WIDTH }}
              >
                {formatDateShort(date)}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto flex">
        <div className="w-64 min-w-[256px] border-r bg-white">
          {tasks.map((task: any) => (
            <div 
              key={task.id} 
              className={`h-10 border-b flex items-center px-2 text-xs truncate ${
                task.is_summary ? 'font-bold bg-blue-50' : ''
              }`}
              style={{ paddingLeft: `${(task.outline_level || 1) * 12}px` }}
              title={task.name}
            >
              {task.task_code} - {task.name}
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-x-auto relative">
          <div className="relative" style={{ width: totalWidth }}>
            <div className="absolute inset-0 flex pointer-events-none">
              {dates.map((_, i) => (
                <div 
                  key={i} 
                  className="border-r border-gray-100 h-full"
                  style={{ width: DAY_WIDTH, minWidth: DAY_WIDTH }}
                />
              ))}
            </div>

            {tasks.map((task: any) => {
              if (!task.start_date || !task.finish_date) return <div key={task.id} className="h-10 border-b" />;
              
              const start = new Date(task.start_date);
              const end = new Date(task.finish_date);
              const startOffset = Math.floor((start.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));
              const duration = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

              return (
                <div key={task.id} className="h-10 border-b relative flex items-center">
                  <div 
                    className={`absolute h-5 rounded-sm ${
                      task.is_critical ? 'bg-red-500' : task.is_summary ? 'bg-blue-600' : 'bg-green-500'
                    }`}
                    style={{ 
                      left: startOffset * DAY_WIDTH, 
                      width: duration * DAY_WIDTH,
                    }}
                  >
                    <div 
                      className="h-full bg-black/20 rounded-l-sm" 
                      style={{ width: `${task.progress_pct || 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}