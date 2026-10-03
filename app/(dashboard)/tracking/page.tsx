import { BarChart3 } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default function TrackingPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Tracking"
        description="Pantau progress aktual vs baseline secara real-time."
        icon={BarChart3}
      />
      <EmptyState
        icon={BarChart3}
        title="Fitur dalam Pengembangan"
        description="Halaman ini akan tersedia pada Fase berikutnya. Fitur akan diporting dari aplikasi ProManage v27 (Google Apps Script)."
        action={
          <Button variant="outline" disabled>
            Coming Soon
          </Button>
        }
      />
    </div>
  );
}