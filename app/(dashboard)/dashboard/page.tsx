'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const DashboardClient = dynamic(
  () => import('@/components/dashboard/DashboardClient').then((mod) => mod.DashboardClient),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-96 w-full items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <span>Memuat dashboard...</span>
      </div>
    ),
  }
);

export default function DashboardPage() {
  return <DashboardClient />;
}
