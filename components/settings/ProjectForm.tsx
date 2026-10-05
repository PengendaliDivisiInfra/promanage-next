'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Loader2, Save } from 'lucide-react';
import { createProject, updateProject } from '@/app/actions/projects';
import { DateField } from '@/components/ui/DateField';

interface Props {
  mode: 'create' | 'edit';
  projectId?: string;
  initial?: any;
}

export function ProjectForm({ mode, projectId, initial = {} }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState<any>({
    code: initial.code || '',
    name: initial.name || '',
    description: initial.description || '',
    location: initial.location || '',
    status: initial.status || 'active',
    project_start: initial.project_start || '',
    project_finish: initial.project_finish || '',
    contract_number: initial.contract_number || '',
    contract_date: initial.contract_date || '',
    sppmk_date: initial.sppmk_date || '',
    contract_value: initial.contract_value || '',
    owner_name: initial.owner_name || '',
    owner_address: initial.owner_address || '',
    owner_contact: initial.owner_contact || '',
    company_name: initial.company_name || '',
    company_address: initial.company_address || '',
    company_phone: initial.company_phone || '',
    company_email: initial.company_email || '',
      notes: initial.notes || '',
  });

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  const handleSubmit = () => {
    if (!form.name) { toast.error('Nama proyek wajib diisi'); return; }
    if (mode === 'create' && !form.code) { toast.error('Kode proyek wajib diisi'); return; }

    startTransition(async () => {
      const result = mode === 'create'
        ? await createProject(form)
        : await updateProject(projectId!, form);

      if (result.ok) {
        toast.success(mode === 'create' ? 'Proyek dibuat' : 'Proyek diupdate');
        if (mode === 'create' && (result as any).project?.id) {
          router.push(`/settings/projects/${(result as any).project.id}`);
        } else {
          // Preserve scroll position (Next.js refresh kadang reset ke atas)
          const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;
          router.refresh();
          if (typeof window !== 'undefined') {
            requestAnimationFrame(() => {
              window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
            });
          }
        }
      } else {
        toast.error(result.error || 'Gagal simpan');
      }
    });
  };

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-700 border-b pb-1.5">{title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{children}</div>
    </div>
  );

  const Field = ({ label, k, type = 'text', full = false, placeholder = '' }: any) => (
    <div className={full ? 'md:col-span-2' : ''}>
      <label className="block text-xs font-medium mb-1 text-gray-600">{label}</label>
      {type === 'date' ? (
        <DateField
          value={form[k] || null}
          onChange={(v) => set(k, v || '')}
          placeholder={placeholder || 'Pilih tanggal'}
        />
      ) : (
        <input
          type={type}
          value={form[k] ?? ''}
          onChange={(e) => set(k, e.target.value)}
          placeholder={placeholder}
          className="w-full flex h-9 rounded-md border border-input bg-white px-2 text-sm"
        />
      )}
    </div>
  );

  const TextField = ({ label, k, rows = 2, full = true }: any) => (
    <div className={full ? 'md:col-span-2' : ''}>
      <label className="block text-xs font-medium mb-1 text-gray-600">{label}</label>
      <textarea
        value={form[k] ?? ''}
        onChange={e => set(k, e.target.value)}
        rows={rows}
        className="w-full rounded-md border border-input bg-white px-2 py-1.5 text-sm"
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <Section title="Informasi Dasar">
        <Field label="Kode Proyek" k="code" placeholder="DJS-2026" />
        <Field label="Status" k="status" placeholder="active / completed / on-hold" />
        <Field label="Nama Proyek" k="name" full placeholder="Rehabilitasi ..." />
        <TextField label="Deskripsi" k="description" rows={2} />
        <Field label="Lokasi" k="location" full placeholder="Kab. Pinrang, Sulawesi Selatan" />
      </Section>

      <Section title="Kontrak & Jadwal">
        <Field label="No. Kontrak" k="contract_number" placeholder="HK.03.03/..." />
        <Field label="Nilai Kontrak (Rp)" k="contract_value" type="number" />
        <Field label="Tanggal Kontrak" k="contract_date" type="date" />
        <Field label="Tanggal SPPMK" k="sppmk_date" type="date" />
        <Field label="Tanggal Mulai" k="project_start" type="date" />
        <Field label="Tanggal Selesai" k="project_finish" type="date" />
      </Section>

      <Section title="Owner / Pemberi Kerja">
        <Field label="Nama Owner" k="owner_name" placeholder="Balai Wilayah Sungai ..." />
        <Field label="Kontak" k="owner_contact" placeholder="0812-xxxx" />
        <Field label="Alamat Owner" k="owner_address" full />
      </Section>

      <Section title="Perusahaan / Kontraktor">
        <Field label="Nama Perusahaan" k="company_name" full placeholder="PT. ..." />
        <Field label="Telepon" k="company_phone" />
        <Field label="Email" k="company_email" type="email" />
        <Field label="Alamat" k="company_address" full />
      </Section>

      <Section title="Catatan">
        <TextField label="Catatan Tambahan" k="notes" rows={3} />
      </Section>

      <div className="flex justify-end gap-2 pt-2 border-t">
        <Button variant="ghost" onClick={() => router.back()} disabled={isPending}>
          Batal
        </Button>
        <Button onClick={handleSubmit} disabled={isPending}>
          {isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
          {mode === 'create' ? 'Buat Proyek' : 'Simpan Perubahan'}
        </Button>
      </div>
    </div>
  );
}