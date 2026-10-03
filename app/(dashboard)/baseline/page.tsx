import { GitBranch } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default function BaselinePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Baseline"
        description="Simpan dan bandingkan snapshot jadwal proyek."
        icon={GitBranch}
      />
      <EmptyState
        icon={GitBranch}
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