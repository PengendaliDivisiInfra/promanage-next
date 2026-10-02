'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { ArrowUpDown, ArrowUp, ArrowDown, Plus, Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TaskFormDialog } from './TaskFormDialog';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';
import type { Task } from '@/lib/supabase/tasks';

interface TaskSheetProps {
  tasks: Task[];
  projectId: string;
}

function fmtDate(v: string | null) {
  if (!v) return '—';
  const d = new Date(v);
  if (isNaN(d.getTime())) return '—';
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
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const handleAdd = () => { setEditingTask(null); setFormOpen(true); };
  const handleEdit = (task: Task) => { setEditingTask(task); setFormOpen(true); };
  const handleDelete = (task: Task) => { setDeletingTask(task); setDeleteOpen(true); };
  const handleSuccess = () => { router.refresh(); };

  const columns = useMemo<ColumnDef<Task>[]>(
    () => [
      { accessorKey: 'task_code', header: 'ID', size: 60,
        cell: (info) => (<span className="font-mono text-xs font-semibold text-primary">{info.getValue() as string}</span>) },
      { accessorKey: 'wbs', header: 'WBS', size: 90,
        cell: (info) => (<span className="font-mono text-xs text-cyan-700">{(info.getValue() as string) || '—'}</span>) },
      { accessorKey: 'name', header: 'TASK NAME', size: 300,
        cell: (info) => {
          const task = info.row.original;
          const indent = ((task.outline_level || 1) - 1) * 16;
          const isSum = task.is_summary;
          const isMS = task.is_milestone;
          const isCrit = task.is_critical && !isSum;
          return (
            <div className={cn('flex items-center gap-1.5 truncate', isSum && 'font-semibold', isCrit && 'text-red-700')} style={{ paddingLeft: `${indent}px` }} title={task.name}>
              {isSum && <span>📁</span>}
              {isMS && <span>💎</span>}
              <span className="truncate">{task.name}</span>
              {isCrit && (<span className="ml-1 rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold text-red-700">KRITIS</span>)}
            </div>
          );
        } },
      { accessorKey: 'duration_days', header: 'DUR', size: 60,
        cell: (info) => (<span className="text-center block">{Number(info.getValue()) || 0}d</span>) },
      { accessorKey: 'start_date', header: 'START', size: 100,
        cell: (info) => (<span className="font-mono text-[11px]">{fmtDate(info.getValue() as string)}</span>) },
      { accessorKey: 'finish_date', header: 'FINISH', size: 100,
        cell: (info) => (<span className="font-mono text-[11px]">{fmtDate(info.getValue() as string)}</span>) },
      { accessorKey: 'progress_pct', header: '%', size: 70,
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
        } },
      { accessorKey: 'priority', header: 'PRI', size: 70,
        cell: (info) => {
          const p = String(info.getValue() || 'medium');
          const colors: Record<string, string> = {
            urgent: 'bg-red-100 text-red-700', high: 'bg-orange-100 text-orange-700',
            medium: 'bg-yellow-100 text-yellow-700', low: 'bg-green-100 text-green-700',
            none: 'bg-gray-100 text-gray-600',
          };
          return (<span className={cn('rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize', colors[p] || colors.medium)}>{p}</span>);
        } },
      { accessorKey: 'assignee', header: 'ASSIGNEE', size: 120,
        cell: (info) => { const v = info.getValue() as string; if (!v) return <span className="text-gray-300 text-xs">—</span>; return <span className="text-xs truncate">{v}</span>; } },
      { accessorKey: 'cost', header: 'COST', size: 130,
        cell: (info) => (<span className="block text-right font-mono text-[11px]">{fmtCurrency(info.getValue() as number)}</span>) },
      { id: 'actions', header: 'AKSI', size: 80,
        cell: (info) => {
          const task = info.row.original;
          return (
            <div className="flex items-center justify-center gap-1">
              <button type="button" onClick={(e) => { e.stopPropagation(); handleEdit(task); }} className="inline-flex h-6 w-6 items-center justify-center rounded text-blue-600 hover:bg-blue-50" title="Edit">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={(e) => { e.stopPropagation(); handleDelete(task); }} className="inline-flex h-6 w-6 items-center justify-center rounded text-red-600 hover:bg-red-50" title="Hapus">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        } },
    ],
    []
  );

  const table = useReactTable({
    data: tasks,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <input type="text" value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} placeholder="🔍 Cari ID, WBS, atau nama task..." className="flex-1 max-w-md px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30" />
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{table.getFilteredRowModel().rows.length} / {tasks.length}</span>
          <button type="button" onClick={handleAdd} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4" />
            Tambah Task
          </button>
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[12px]">
            <thead className="bg-gray-50 border-b">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => {
                    const sorted = header.column.getIsSorted();
                    const canSort = header.column.getCanSort() && header.id !== 'actions';
                    return (
                      <th key={header.id} style={{ width: header.getSize() }} className={cn('px-2 py-2.5 text-left font-semibold text-[10px] uppercase tracking-wider text-muted-foreground', canSort && 'cursor-pointer select-none hover:bg-gray-100')} onClick={canSort ? header.column.getToggleSortingHandler() : undefined}>
                        <div className="flex items-center gap-1">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {canSort && (<span className="text-gray-400">{sorted === 'asc' ? <ArrowUp className="h-3 w-3" /> : sorted === 'desc' ? <ArrowDown className="h-3 w-3" /> : <ArrowUpDown className="h-3 w-3 opacity-40" />}</span>)}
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
                return (
                  <tr key={row.id} className={cn('border-b transition-colors hover:bg-blue-50', idx % 2 === 1 && 'bg-gray-50/50', isSum && 'bg-blue-50/60', isCrit && 'bg-red-50/40')}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-2 py-1.5 align-middle">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {table.getRowModel().rows.length === 0 && (<div className="py-12 text-center text-sm text-muted-foreground">Tidak ada task yang cocok.</div>)}
      </div>

      <TaskFormDialog open={formOpen} onOpenChange={setFormOpen} projectId={projectId} task={editingTask} onSuccess={handleSuccess} />
      <DeleteConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} task={deletingTask} onSuccess={handleSuccess} />
    </div>
  );
}