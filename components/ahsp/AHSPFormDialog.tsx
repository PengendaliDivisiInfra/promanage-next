'use client';

import { useState, useTransition } from 'react';
import { createAHSP } from '@/app/actions/ahsp';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, AlertTriangle } from 'lucide-react';
import { MAX_OVERHEAD_PCT, MAX_SMKK_PCT } from '@/lib/ahsp/types';

interface KategoriOption {
  id: string;
  code: string;
  name: string;
}

interface AHSPFormDialogProps {
  kategoriList?: KategoriOption[];
  onSuccess?: () => void;
}

export function AHSPFormDialog({ kategoriList = [], onSuccess }: AHSPFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [overheadPct, setOverheadPct] = useState(10);
  const [smkkPct, setSmkkPct] = useState(2);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await createAHSP(formData);
      if (result.ok) {
        toast.success('AHSP berhasil dibuat!');
        setOpen(false);
        onSuccess?.();
      } else {
        toast.error(result.error || 'Gagal membuat AHSP');
      }
    });
  };

  const overheadWarning = overheadPct > MAX_OVERHEAD_PCT;
  const smkkWarning = smkkPct > MAX_SMKK_PCT;

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="mr-2 h-4 w-4" /> Tambah AHSP
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">Tambah AHSP Baru</h2>
                  <button type="button" onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Kode AHSP *</label>
                  <input name="ahsp_code" required placeholder="Contoh: A.2.02.1"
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
                  Simpan AHSP
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}