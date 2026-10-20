'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function RabProjectSync({ currentProjectId }: { currentProjectId: string }) {
  const router = useRouter();

  useEffect(() => {
    // Baca cookie pm_current_project
    const cookieValue = document.cookie
      .split('; ')
      .find((row) => row.startsWith('pm_current_project='))
      ?.split('=')[1];

    // Jika cookie beda dengan URL, paksa pindah halaman
    if (cookieValue && cookieValue !== currentProjectId) {
      router.replace(`/reports/rab/${cookieValue}`);
    }
  }, [currentProjectId, router]);

  return null;
}
