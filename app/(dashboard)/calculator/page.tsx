import { Calculator } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

export default function CalculatorAHSPPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Calculator AHSP"
        description="Kalkulasi AHSP sesuai SE DJBK No.68/2024."
        icon={Calculator}
      />
      <EmptyState
        icon={Calculator}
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