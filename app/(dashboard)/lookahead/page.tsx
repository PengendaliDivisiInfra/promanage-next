import { CalendarRange } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default function LookaheadPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Lookahead"
        description="Jadwal rolling 7-28 hari ke depan untuk site meeting."
        icon={CalendarRange}
      />
      <EmptyState
        icon={CalendarRange}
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