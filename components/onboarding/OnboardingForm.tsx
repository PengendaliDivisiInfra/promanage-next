'use client';

import { useState, useTransition } from 'react';
import { createOrganization } from '@/app/actions/organization';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export function OnboardingForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug) {
      toast.error('Nama dan Slug wajib diisi');
      return;
    }

    startTransition(async () => {
      // Kirim objek langsung, bukan FormData
      const result = await createOrganization({ name, slug });
      
      if (result.ok) {
        toast.success('Organisasi berhasil dibuat!');
        router.push('/dashboard');
      } else {
        toast.error(result.error || 'Gagal membuat organisasi');
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Nama Organisasi / Perusahaan</label>
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            // Auto-generate slug dari nama
            setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
          }}
          placeholder="Contoh: PT Konstruksi Nusantara"
          className="w-full flex h-10 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Slug (URL-friendly)</label>
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="pt-konstruksi-nusantara"
          className="w-full flex h-10 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
          required
        />
        <p className="text-xs text-muted-foreground mt-1">Hanya huruf kecil, angka, dan tanda hubung</p>
      </div>
      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? 'Membuat...' : 'Buat Organisasi'}
      </Button>
    </form>
  );
}