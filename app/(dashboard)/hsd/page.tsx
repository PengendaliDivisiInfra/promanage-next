import { DollarSign } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

export default function DaftarHSDPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Daftar HSD"
        description="Harga Satuan Dasar — bahan, upah, dan alat."
        icon={DollarSign}
      />
      <EmptyState
        icon={DollarSign}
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