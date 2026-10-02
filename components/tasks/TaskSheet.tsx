'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { recalculateSchedule } from '@/app/actions/cpm';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Plus,
  Pencil,
  Trash2,
  ChevronRight,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Radio,
  Upload,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { TaskFormDialog } from './TaskFormDialog';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';
import { ExportMenu } from './ExportMenu';
import { ImportDialog } from './ImportDialog';
import { getVisibleTasks, hasChildren } from '@/lib/tasks-hierarchy';
import { useRealtimeTasks } from '@/hooks/useRealtimeTasks';
import type { Task } from '@/lib/supabase/tasks';

interface TaskSheetProps {
  tasks: Task[];
  projectId: string;
}

const LS_KEY = 'promanage.tasks.collapsed.v1';

function fmtDate(v: string | null) {
  if (!v) return 'â€”';
  const d = new Date(v);
  if (isNaN(d.getTime())) return 'â€”';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function fmtCurrency(n: number | null) {
  if (!n) return 'Rp 0';
  return 'Rp ' + Number(n).toLocaleString('id-ID', { maximumFractionDigits: 0 });
}

export function TaskSheet({ tasks, projectId }: TaskSheetProps) {
  const router = useRouter();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const handleRecalculate = async () => {
    setIsCalculating(true);
    const result = await recalculateSchedule(projectId);
    setIsCalculating(false);
    
    if (result.ok) {
      toast.success(`Jadwal berhasil dihitung! Durasi proyek: ${result.project_duration} hari.`);
    } else {
      toast.error(result.error || 'Gagal menghitung jadwal.');
    }
  };

  // â”€â”€ Collapse state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) setCollapsedIds(new Set(arr));
      }
    } catch (e) {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(Array.from(collapsedIds)));
    } catch (e) {
      // ignore
    }
  }, [collapsedIds]);

  const toggleCollapse = (taskId: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  const collapseAll = () => {
    const summaryIds = tasks.filter((t) => t.is_summary).map((t: any) => t.id);
    setCollapsedIds(new Set(summaryIds));
  };

  const expandAll = () => setCollapsedIds(new Set());

  // â”€â”€ Realtime sync â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const refreshTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipToastRef = useRef(false);

  const debouncedRefresh = useCallback(
    (message: string) => {
      if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = setTimeout(() => {
        if (!skipToastRef.current) {
          toast.info(message, { id: 'realtime-update', duration: 2000 });
        }
        router.refresh();
      }, 300);
    },
    [router]
  );

  const { connected } = useRealtimeTasks({
    projectId,
    onInsert: () => debouncedRefresh('ðŸ“¥ Task baru ditambahkan'),
    onUpdate: () => debouncedRefresh('âœï¸ Task diperbarui'),
    onDelete: () => debouncedRefresh('ðŸ—‘ Task dihapus'),
  });

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
    };
  }, []);

  // â”€â”€ Visible tasks â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const visibleTasks = useMemo(
    () => getVisibleTasks(tasks, collapsedIds),
    [tasks, collapsedIds]
  );

  const summaryIds = useMemo(
    () => new Set(tasks.filter((t) => t.is_summary).map((t: any) => t.id)),
    [tasks]
  );

  const handleAdd = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const handleDelete = (task: Task) => {
    setDeletingTask(task);
    setDeleteOpen(true);
  };

  const handleSuccess = () => {
    // Suppress realtime toast untuk 1s karena kita yang trigger
    skipToastRef.current = true;
    router.refresh();
    setTimeout(() => {
      skipToastRef.current = false;
    }, 1500);
  };

  const columns = useMemo<ColumnDef<Task>[]>(
    () => [
      {
        accessorKey: 'task_code',
        header: 'ID',
        size: 80,
        cell: (info) => {
          const task = info.row.original;
          const hasKids = hasChildren(tasks, task);
          const isCollapsed = collapsedIds.has(task.id);

          return (
            <div className="flex items-center gap-1">
              {hasKids ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCollapse(task.id);
                  }}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-gray-500 hover:bg-gray-200"
                  title={isCollapsed ? 'Expand' : 'Collapse'}
                >
                  {isCollapsed ? (
                    <ChevronRight className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              ) : (
                <span className="h-5 w-5 shrink-0"></span>
              )}
              <span className="font-mono text-xs font-semibold text-primary">
                {task.task_code}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: 'wbs',
        header: 'WBS',
        size: 90,
        cell: (info) => (
          <span className="font-mono text-xs text-cyan-700">
            {(info.getValue() as string) || 'â€”'}
          </span>
        ),
      },
      {
        accessorKey: 'name',
        header: 'TASK NAME',
        size: 300,
        cell: (info) => {
          const task = info.row.original;
          const indent = ((task.outline_level || 1) - 1) * 16;
          const isSum = task.is_summary;
          const isMS = task.is_milestone;
          const isCrit = task.is_critical && !isSum;
          return (
            <div
              className={cn(
                'flex items-center gap-1.5 truncate',
                isSum && 'font-semibold',
                isCrit && 'text-red-700'
              )}
              style={{ paddingLeft: `${indent}px` }}
              title={task.name}
            >
              {isSum && <span>ðŸ“</span>}
              {isMS && <span>ðŸ’Ž</span>}
              <span className="truncate">{task.name}</span>
              {isCrit && (
                <span className="ml-1 rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold text-red-700">
                  KRITIS
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: 'duration_days',
        header: 'DUR',
        size: 60,
        cell: (info) => (
          <span className="text-center block">{Number(info.getValue()) || 0}d</span>
        ),
      },
      {
        accessorKey: 'start_date',
        header: 'START',
        size: 100,
        cell: (info) => (
          <span className="font-mono text-[11px]">{fmtDate(info.getValue() as string)}</span>
        ),
      },
      {
        accessorKey: 'finish_date',
        header: 'FINISH',
        size: 100,
        cell: (info) => (
          <span className="font-mono text-[11px]">{fmtDate(info.getValue() as string)}</span>
        ),
      },
      {
        accessorKey: 'progress_pct',
        header: '%',
        size: 70,
        cell: (info) => {
          const pct = Math.min(100, Math.max(0, Number(info.getValue()) || 0));
          return (
            <div className="flex items-center gap-1.5">
              <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: `${pct}%` }} />
              </div>
              <span className="text-[10px] font-mono w-8 text-right">{pct.toFixed(0)}%</span>
            </div>
          );
        },
      },
      {
        accessorKey: 'priority',
        header: 'PRI',
        size: 70,
        cell: (info) => {
          const p = String(info.getValue() || 'medium');
          const colors: Record<string, string> = {
            urgent: 'bg-red-100 text-red-700',
            high: 'bg-orange-100 text-orange-700',
            medium: 'bg-yellow-100 text-yellow-700',
            low: 'bg-green-100 text-green-700',
            none: 'bg-gray-100 text-gray-600',
          };
          return (
            <span
              className={cn(
                'rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize',
                colors[p] || colors.medium
              )}
            >
              {p}
            </span>
          );
        },
      },
      {
        accessorKey: 'assignee',
        header: 'ASSIGNEE',
        size: 120,
        cell: (info) => {
          const v = info.getValue() as string;
          if (!v) return <span className="text-gray-300 text-xs">â€”</span>;
          return <span className="text-xs truncate">{v}</span>;
        },
      },
      {
        accessorKey: 'cost',
        header: 'COST',
        size: 130,
        cell: (info) => (
          <span className="block text-right font-mono text-[11px]">
            {fmtCurrency(info.getValue() as number)}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'AKSI',
        size: 80,
        cell: (info) => {
          const task = info.row.original;
          return (
            <div className="flex items-center justify-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEdit(task);
                }}
                className="inline-flex h-6 w-6 items-center justify-center rounded text-blue-600 hover:bg-blue-50"
                title="Edit"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(task);
                }}
                className="inline-flex h-6 w-6 items-center justify-center rounded text-red-600 hover:bg-red-50"
                title="Hapus"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        },
      },
    ],
    [tasks, collapsedIds]
  );

  const table = useReactTable({
    data: visibleTasks,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const totalSummaries = summaryIds.size;
  const collapsedCount = collapsedIds.size;
  const hiddenCount = tasks.length - visibleTasks.length;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-1 min-w-[300px]">
          <input
            type="text"
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="ðŸ” Cari ID, WBS, atau nama task..."
            className="flex-1 max-w-md px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30"
          />

          {/* Live indicator */}
          <div
            className={cn(
              'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors',
              connected
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-500'
            )}
            title={connected ? 'Realtime sync aktif' : 'Reconnecting...'}
          >
            <Radio
              className={cn('h-3 w-3', connected && 'animate-pulse')}
            />
            {connected ? 'LIVE' : 'OFFLINE'}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground">
            {visibleTasks.length} / {tasks.length} task
            {hiddenCount > 0 && ` (${hiddenCount} tersembunyi)`}
          </span>

          <div className="flex items-center rounded-md border">
            <button
              type="button"
              onClick={collapseAll}
              disabled={collapsedCount === totalSummaries && totalSummaries > 0}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-l-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Collapse semua summary"
            >
              <ChevronsDownUp className="h-3.5 w-3.5" />
              Collapse
            </button>
            <div className="w-px h-5 bg-border" />
            <button
              type="button"
              onClick={expandAll}
              disabled={collapsedCount === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-r-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Expand semua"
            >
              <ChevronsUpDown className="h-3.5 w-3.5" />
              Expand
            </button>
          </div>

          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border bg-white px-3 py-2 text-sm font-medium hover:bg-gray-50"
          >
            <Upload className="h-4 w-4" />
            Import
          </button>
          <ExportMenu tasks={tasks} projectName="ProManage" />
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRecalculate}
            disabled={isCalculating}
          >
            {isCalculating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Calculator className="mr-2 h-4 w-4" />}
            Hitung CPM
          </Button>
          
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Tambah Task
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[12px]">
            <thead className="bg-gray-50 border-b">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => {
                    const sorted = header.column.getIsSorted();
                    const canSort =
                      header.column.getCanSort() && header.id !== 'actions';
                    return (
                      <th
                        key={header.id}
                        style={{ width: header.getSize() }}
                        className={cn(
                          'px-2 py-2.5 text-left font-semibold text-[10px] uppercase tracking-wider text-muted-foreground',
                          canSort && 'cursor-pointer select-none hover:bg-gray-100'
                        )}
                        onClick={
                          canSort ? header.column.getToggleSortingHandler() : undefined
                        }
                      >
                        <div className="flex items-center gap-1">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {canSort && (
                            <span className="text-gray-400">
                              {sorted === 'asc' ? (
                                <ArrowUp className="h-3 w-3" />
                              ) : sorted === 'desc' ? (
                                <ArrowDown className="h-3 w-3" />
                              ) : (
                                <ArrowUpDown className="h-3 w-3 opacity-40" />
                              )}
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row, idx) => {
                const task = row.original;
                const isSum = task.is_summary;
                const isCrit = task.is_critical && !isSum;
                const isCollapsed = collapsedIds.has(task.id);

                return (
                  <tr
                    key={row.id}
                    className={cn(
                      'border-b transition-colors hover:bg-blue-50',
                      idx % 2 === 1 && 'bg-gray-50/50',
                      isSum && 'bg-blue-50/60',
                      isCrit && 'bg-red-50/40',
                      isCollapsed && isSum && 'border-b-2 border-blue-200'
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-2 py-1.5 align-middle">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {table.getRowModel().rows.length === 0 && (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Tidak ada task yang cocok.
          </div>
        )}
      </div>

      {collapsedCount > 0 && (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <span>
            ðŸ”½ {collapsedCount} section collapsed Â· {hiddenCount} task tersembunyi
          </span>
          <button
            type="button"
            onClick={expandAll}
            className="text-primary hover:underline"
          >
            Tampilkan semua
          </button>
        </div>
      )}

      <TaskFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        projectId={projectId}
        task={editingTask}
        onSuccess={handleSuccess}
      />

      <ImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        projectId={projectId}
        onSuccess={handleSuccess}
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        task={deletingTask}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
