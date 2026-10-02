import { BarChart3 } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

export default function EVMDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="EVM Dashboard"
        description="Earned Value Management — SPI, CPI, EAC, VAC."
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