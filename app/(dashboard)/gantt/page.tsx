import { GanttChart } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

export default function GanttChartPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Gantt Chart"
        description="Visualisasi timeline proyek dan dependency antar task."
        icon={GanttChart}
      />
      <EmptyState
        icon={GanttChart}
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