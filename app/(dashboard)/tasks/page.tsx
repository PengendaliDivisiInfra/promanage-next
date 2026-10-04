import { redirect } from 'next/navigation';
import { ListTodo } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { TaskSheet } from '@/components/tasks/TaskSheet';
import { RABImportDialog } from '@/components/import/RABImportDialog';
import { getCurrentProject } from '@/lib/supabase/project';
import { getTasksByProject } from '@/lib/supabase/tasks';
import { getMasterAHSPForMatching } from '@/app/actions/import-rab';

export const dynamic = 'force-dynamic';

export default async function TasksPage() {
  const project = await getCurrentProject();

  if (!project) {
    redirect('/onboarding');
  }

  const [tasks, masterAHSPRes] = await Promise.all([
    getTasksByProject(project.id),
    getMasterAHSPForMatching(),
  ]);

  const masterAHSP = masterAHSPRes.ok ? masterAHSPRes.data : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Task Sheet"
        description={`${project.name} · ${tasks.length} task`}
        icon={ListTodo}
      />

      <TaskSheet
        tasks={tasks}
        projectId={project.id}
        masterAHSP={masterAHSP}
      />
    </div>
  );
}