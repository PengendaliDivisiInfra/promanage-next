'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Root Error]', error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-red-600">Terjadi Kesalahan</CardTitle>
          <CardDescription>
            Sistem mengalami masalah saat memuat halaman
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700 font-mono break-words">
            {error.message || 'Unknown error'}
          </div>
          <div className="flex gap-2">
            <Button onClick={reset} variant="outline">
              Coba Lagi
            </Button>
            <Button onClick={() => (window.location.href = '/dashboard')}>
              Ke Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}