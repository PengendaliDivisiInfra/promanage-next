import { TrendingUp } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

export default function SCurvePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="S-Curve"
        description="Kurva-S PV, EV, dan AC kumulatif per periode."
        icon={TrendingUp}
      />
      <EmptyState
        icon={TrendingUp}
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