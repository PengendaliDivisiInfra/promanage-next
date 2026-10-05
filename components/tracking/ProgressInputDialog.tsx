'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { recordProgress } from '@/app/actions/tracking';

type Props = {
  taskId: string;
  taskCode: string;
  taskName: string;
  currentPct: number;
  onClose: () => void;
};

export function ProgressInputDialog({
  taskId, taskCode, taskName, currentPct, onClose,
}: Props) {
  const [pct, setPct] = useState<number>(currentPct);
  const [notes, setNotes] = useState('');
  const [pending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      const res = await recordProgress({ taskId, progressPct: pct, notes });
      if (!res.ok) { toast.error(res.error ?? 'Gagal simpan'); return; }
      toast.success('Progress tersimpan');
      onClose();
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-lg bg-background p-6 shadow-xl">
        <h2 className="text-lg font-semibold">Update Progress</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {taskCode} - {taskName}
        </p>

        <div className="mt-4 space-y-3">
          <label className="block text-sm font-medium">Progress (%)</label>
          <input
            type="range" min={0} max={100} step={1}
            value={pct}
            onChange={(e) => setPct(Number(e.target.value))}
            className="w-full"
          />
          <input
            type="number" min={0} max={100}
            value={pct}
            onChange={(e) => setPct(Number(e.target.value))}
            className="w-24 rounded border px-2 py-1 text-sm"
          />

          <label className="block text-sm font-medium">Catatan (opsional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full rounded border px-2 py-1 text-sm"
            placeholder="Misal: pekerjaan galian selesai, mulai pasangan..."
          />
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded border px-3 py-1.5 text-sm"
            disabled={pending}
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
            disabled={pending}
          >
            {pending ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </div>
    </div>
  );
}
