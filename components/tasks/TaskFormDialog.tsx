'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { createTask, updateTask, type TaskFormData } from '@/app/actions/tasks';
import type { Task } from '@/lib/supabase/tasks';

interface TaskFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  task?: Task | null;
  onSuccess?: () => void;
}

const PRIORITIES = ['urgent', 'high', 'medium', 'low', 'none'];
const CONSTRAINTS = ['ASAP', 'SNET', 'MSO', 'FNET', 'FNLT', 'MFO'];

export function TaskFormDialog({
  open,
  onOpenChange,
  projectId,
  task,
  onSuccess,
}: TaskFormDialogProps) {
  const isEdit = !!task;

  const [form, setForm] = useState<TaskFormData>({
    task_code: '',
    wbs: '',
    name: '',
    duration_days: 1,
    start_date: '',
    finish_date: '',
    progress_pct: 0,
    priority: 'medium',
    assignee: '',
    tags: [],
    notes: '',
    cost: 0,
    constraint_type: 'ASAP',
    schedule_mode: 'auto',
    is_milestone: false,
  });
  const [tagsInput, setTagsInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (task) {
        setForm({
          task_code: task.task_code,
          wbs: task.wbs || '',
          name: task.name,
          duration_days: task.duration_days || 0,
          start_date: task.start_date || '',
          finish_date: task.finish_date || '',
          progress_pct: task.progress_pct || 0,
          priority: task.priority || 'medium',
          assignee: task.assignee || '',
          tags: task.tags || [],
          notes: task.notes || '',
          cost: task.cost || 0,
          constraint_type: task.constraint_type || 'ASAP',
          schedule_mode: task.schedule_mode || 'auto',
          is_milestone: task.is_milestone || false,
        });
        setTagsInput((task.tags || []).join(', '));
      } else {
        setForm({
          task_code: '',
          wbs: '',
          name: '',
          duration_days: 1,
          start_date: '',
          finish_date: '',
          progress_pct: 0,
          priority: 'medium',
          assignee: '',
          tags: [],
          notes: '',
          cost: 0,
          constraint_type: 'ASAP',
          schedule_mode: 'auto',
          is_milestone: false,
        });
        setTagsInput('');
      }
    }
  }, [open, task]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.task_code.trim()) {
      toast.error('ID Task wajib diisi');
      return;
    }
    if (!form.name.trim()) {
      toast.error('Nama Task wajib diisi');
      return;
    }

    const payload: TaskFormData = {
      ...form,
      tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
    };

    setLoading(true);
    try {
      const result = isEdit
        ? await updateTask(task!.id, payload)
        : await createTask(projectId, payload);

      if (!result.ok) {
        toast.error(result.error || 'Gagal menyimpan');
        return;
      }

      toast.success(isEdit ? `Task ${form.task_code} diperbarui` : `Task ${form.task_code} dibuat`);
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error tidak diketahui');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={() => !loading && onOpenChange(false)} />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-4">
          <h2 className="text-xl font-bold">{isEdit ? 'Edit Task' : 'Tambah Task Baru'}</h2>
          <p className="text-sm text-muted-foreground">
            {isEdit ? `Mengubah task ${task!.task_code}` : 'Isi detail task yang akan dibuat'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">ID Task *</label>
              <input type="text" value={form.task_code} onChange={(e) => setForm({ ...form, task_code: e.target.value })} placeholder="T48" className="w-full rounded-md border px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">WBS</label>
              <input type="text" value={form.wbs} onChange={(e) => setForm({ ...form, wbs: e.target.value })} placeholder="1.2.3" className="w-full rounded-md border px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Nama Task *</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama pekerjaan..." className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading} required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Durasi (hari)</label>
              <input type="number" value={form.duration_days} onChange={(e) => setForm({ ...form, duration_days: Number(e.target.value) || 0 })} min={0} className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Progress (%)</label>
              <input type="number" value={form.progress_pct} onChange={(e) => setForm({ ...form, progress_pct: Number(e.target.value) || 0 })} min={0} max={100} className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Start Date</label>
              <input type="date" value={form.start_date || ''} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Finish Date</label>
              <input type="date" value={form.finish_date || ''} onChange={(e) => setForm({ ...form, finish_date: e.target.value })} className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Priority</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading}>
                {PRIORITIES.map((p) => <option key={p} value={p} className="capitalize">{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Assignee</label>
              <input type="text" value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} placeholder="Nama penanggung jawab" className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Constraint</label>
              <select value={form.constraint_type} onChange={(e) => setForm({ ...form, constraint_type: e.target.value })} className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading}>
                {CONSTRAINTS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Schedule Mode</label>
              <select value={form.schedule_mode} onChange={(e) => setForm({ ...form, schedule_mode: e.target.value })} className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading}>
                <option value="auto">Auto</option>
                <option value="manual">Manual</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Tags</label>
            <input type="text" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="struktur, kritis, klien (pisahkan dengan koma)" className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Cost (Rp)</label>
            <input type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: Number(e.target.value) || 0 })} min={0} step={1000} className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading} />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_milestone} onChange={(e) => setForm({ ...form, is_milestone: e.target.checked })} disabled={loading} className="h-4 w-4 rounded border-gray-300" />
            <span className="text-sm">💎 Jadikan sebagai Milestone</span>
          </label>

          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Catatan tambahan..." className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" disabled={loading} />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <button type="button" onClick={() => onOpenChange(false)} disabled={loading} className="px-4 py-2 text-sm rounded-md border hover:bg-gray-50 disabled:opacity-50">Batal</button>
            <button type="submit" disabled={loading} className="inline-flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Buat Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}