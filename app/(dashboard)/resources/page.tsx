import { getCurrentProject } from '@/lib/supabase/project';
import { getProjectResourceRollup } from '@/app/actions/task-resources';
import { listProjectResources } from '@/app/actions/resources';
import { redirect } from 'next/navigation';
import { ResourceSheetClient } from '@/components/resources/ResourceSheetClient';
import { PageHeader } from '@/components/shared/page-header';
import { Users, Settings2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default async function ResourcesPage() {
  const project = await getCurrentProject();
  if (!project) redirect('/onboarding');

  const [rollup, resourcesRes] = await Promise.all([
    getProjectResourceRollup(project.id),
    listProjectResources(project.id, { manualOnly: true }),
  ]);

  const manualResources = resourcesRes.ok ? resourcesRes.data : [];

  return (
    <div className="space-y-6">

      <div className="flex justify-end">
        <Link href="/resources/density">
          <Button variant="outline" size="sm">
            <Settings2 className="h-3.5 w-3.5 mr-1" />
            Density Config
          </Button>
        </Link>
      </div>
      <PageHeader
        title="Resource Sheet"
        description={project.name + ' · ' + (rollup || []).length + ' jenis resource'}
        icon={Users}
      />
      <ResourceSheetClient
        data={rollup || []}
        manualResources={manualResources as any}
        projectId={project.id}
        projectName={project.name}
      />
    </div>
  );
}
