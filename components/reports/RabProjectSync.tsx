'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function RabProjectSync({ currentProjectId }: { currentProjectId: string }) {
  const router = useRouter();

  useEffect(() => {
    const checkCookie = () => {
      const cookieValue = document.cookie
        .split('; ')
        .find((row) => row.startsWith('pm_current_project='))
        ?.split('=')[1];

      if (cookieValue && cookieValue !== currentProjectId) {
        router.replace(`/reports/rab/${cookieValue}`);
      }
    };

    // Cek segera, lalu ulangi setiap 1 detik
    checkCookie();
    const interval = setInterval(checkCookie, 1000);
    return () => clearInterval(interval);
  }, [currentProjectId, router]);

  return null;
}