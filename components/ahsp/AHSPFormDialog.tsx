'use client';

import { useState, useTransition } from 'react';
import { createAHSP, createWorkingAHSP } from '@/app/actions/ahsp';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, AlertTriangle } from 'lucide-react';
import { MAX_OVERHEAD_PCT, MAX_SMKK_PCT } from '@/lib/ahsp/types';

interface KategoriOption {
  id: string;
  code: string;
  name: string;
}

interface ProjectOpt {
  id: string;
  code: string;
  name: string;
}

interface AHSPFormDialogProps {
  mode?: 'master' | 'working';
  kategoriList?: KategoriOption[];
  projects?: ProjectOpt[];
  defaultProjectId?: string;
  onSuccess?: () => void;
}

export function AHSPFormDialog({
  mode = 'master',
  kategoriList = [],
  projects = [],
  defaultProjectId = '',
  onSuccess,
}: AHSPFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [overheadPct, setOverheadPct] = useState(10);
  const [smkkPct, setSmkkPct] = useState(2);
  const [projectId, setProjectId] = useState(defaultProjectId);

  const isWorking = mode === 'working';

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isWorking && !projectId) {
      toast.error('Pilih proyek dulu');
      return;
    }

    const formData = new FormData(e.currentTarget);
    if (isWorking) {
      formData.set('project_id', projectId);
    }

    startTransition(async () => {
      const result = isWorking
        ? await createWorkingAHSP(formData)
        : await createAHSP(formData);

      if (result.ok) {
        toast.success(isWorking ? 'AHSP ditambahkan ke Working Copy' : 'AHSP master berhasil dibuat!');
        setOpen(false);
        onSuccess?.();
      } else {
        toast.error(result.error || 'Gagal menyimpan AHSP');
      }
    });
  };

  const overheadWarning = overheadPct > MAX_OVERHEAD_PCT;
  const smkkWarning = smkkPct > MAX_SMKK_PCT;

  return (
    <>
      <Button onClick={() => setOpen(true)} variant={isWorking ? 'default' : 'outline'}>
        <Plus className="mr-2 h-4 w-4" />
        {isWorking ? 'Buat AHSP Baru' : 'Tambah AHSP'}
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">
                    {isWorking ? 'Buat AHSP Working Copy' : 'Tambah AHSP Master'}
                  </h2>
                  <button type="button" onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
                </div>

                {isWorking && (
                  <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-900">
                    AHSP ini akan dibuat sebagai <strong>working copy</strong> proyek terpilih. Tidak mengubah master SE 47/2026.
                  </div>
                )}

                {isWorking && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Proyek *</label>
                    <select
                      value={projectId}
                      onChange={(e) => setProjectId(e.target.value)}
                      required
                      className="w-full flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                    >
                      <option value="">— Pilih Proyek —</option>
                      {projects.map(p => (
                        <option key={p.id} value={p.id}>[{p.code}] {p.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Kode AHSP {isWorking ? '(opsional)' : '*'}
                  </label>
                  <input name="ahsp_code" required={!isWorking}
                    placeholder={isWorking ? 'Kosongkan untuk auto-generate' : 'Contoh: A.2.02.1'}
                    className="w-full flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Deskripsi Pekerjaan *</label>
                  <input name="description" required placeholder="Contoh: Galian Tanah Biasa"
                    className="w-full flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Satuan *</label>
                    <input name="unit" required placeholder="m3, kg, m2"
                      className="w-full flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Kategori SDA</label>
                    <select name="sda_category" defaultValue=""
                      className="w-full flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm">
                      <option value="">— Pilih Kategori —</option>
                      {kategoriList.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {isWorking && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Volume</label>
                      <input name="volume" type="number" step="0.0001" placeholder="0"
                        className="w-full flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Satuan Volume</label>
                      <input name="volume_unit" placeholder="m3, m2, unit"
                        className="w-full flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm" />
                    </div>
                  </div>
                )}

                {isWorking && (
                  <div>
                    <label className="block text-sm font-medium mb-1">AHSP Terkait</label>
                    <input name="related_ahsp_code" placeholder="Contoh: A.1.01.b1.1 (opsional)"
                      className="w-full flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm" />
                    <p className="text-[10px] text-gray-500 mt-1">Kode AHSP lain yang menjadi referensi silang.</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Overhead & Profit (%)
                      <span className="text-xs text-gray-400 ml-1">max {MAX_OVERHEAD_PCT}%</span>
                    </label>
                    <input
                      name="overhead_pct"
                      type="number"
                      step="0.01"
                      value={overheadPct}
                      onChange={(e) => setOverheadPct(Number(e.target.value))}
                      className={`w-full flex h-9 rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm ${
                        overheadWarning ? 'border-red-500 bg-red-50' : 'border-input'
                      }`}
                    />
                    {overheadWarning && (
                      <p className="text-[10px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Akan dibatasi ke {MAX_OVERHEAD_PCT}% sesuai SE DJBK
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Biaya SMKK (%)
                      <span className="text-xs text-gray-400 ml-1">max {MAX_SMKK_PCT}%</span>
                    </label>
                    <input
                      name="smkk_pct"
                      type="number"
                      step="0.01"
                      value={smkkPct}
                      onChange={(e) => setSmkkPct(Number(e.target.value))}
                      className={`w-full flex h-9 rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm ${
                        smkkWarning ? 'border-red-500 bg-red-50' : 'border-input'
                      }`}
                    />
                    {smkkWarning && (
                      <p className="text-[10px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Akan dibatasi ke {MAX_SMKK_PCT}%
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Catatan</label>
                  <textarea name="notes" rows={2} placeholder="Opsional"
                    className="w-full flex rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm" />
                </div>
              </div>

              <div className="flex justify-end gap-2 px-6 py-4 border-t bg-gray-50">
                <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isPending}>Batal</Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isWorking ? 'Simpan ke Working Copy' : 'Simpan AHSP'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}