import { getCurrentProject } from '@/lib/supabase/project';
import { getProjectResourceRollup } from '@/app/actions/task-resources';
import { listProjectResources } from '@/app/actions/resources';
import { redirect } from 'next/navigation';
import { ResourceSheetClient } from '@/components/resources/ResourceSheetClient';
import { PageHeader } from '@/components/shared/page-header';
import { Users } from 'lucide-react';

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