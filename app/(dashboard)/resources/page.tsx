import { getCurrentProject } from '@/lib/supabase/project';
import { getProjectResourceRollup } from '@/app/actions/task-resources';
import { redirect } from 'next/navigation';
import { ResourceSheetClient } from '@/components/resources/ResourceSheetClient';
import { PageHeader } from '@/components/shared/page-header';
import { Users } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ResourcesPage() {
  const project = await getCurrentProject();
  if (!project) redirect('/onboarding');

  const rollup = await getProjectResourceRollup(project.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resource Sheet"
        description={`${project.name} · ${(rollup || []).length} jenis resource`}
        icon={Users}
      />
      <ResourceSheetClient
        data={rollup || []}
        projectId={project.id}
        projectName={project.name}
      />
    </div>
  );
}