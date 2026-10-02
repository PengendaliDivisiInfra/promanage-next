'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FolderKanban, Building2 } from 'lucide-react';
import { createOrganization } from '@/app/actions/organization';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNameChange = (value: string) => {
    setName(value);
    // Auto-generate slug dari nama
    const autoSlug = value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 50);
    setSlug(autoSlug);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Nama organisasi wajib diisi');
      return;
    }

    if (!slug.trim() || slug.length < 3) {
      setError('Slug minimal 3 karakter');
      return;
    }

    setLoading(true);
    const result = await createOrganization({ name: name.trim(), slug: slug.trim() });
    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'Gagal membuat organisasi');
      return;
    }

    router.push('/dashboard');
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <FolderKanban className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl">Selamat Datang di ProManage</CardTitle>
          <CardDescription>
            Buat organisasi pertama Anda untuk mulai mengelola proyek
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Nama Organisasi / Perusahaan</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Contoh: PT Konstruksi Nusantara"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug (URL-friendly)</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="pt-konstruksi-nusantara"
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Hanya huruf kecil, angka, dan tanda hubung
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              <Building2 className="mr-2 h-4 w-4" />
              {loading ? 'Membuat...' : 'Buat Organisasi'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}