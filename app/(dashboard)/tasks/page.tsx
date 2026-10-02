import { redirect } from 'next/navigation';
import { ListTodo } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { TaskSheet } from '@/components/tasks/TaskSheet';
import { getCurrentProject } from '@/lib/supabase/project';
import { getTasksByProject } from '@/lib/supabase/tasks';

export const dynamic = 'force-dynamic';

export default async function TasksPage() {
  const project = await getCurrentProject();

  if (!project) {
    redirect('/onboarding');
  }

  const tasks = await getTasksByProject(project.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Task Sheet"
        description={`${project.name} · ${tasks.length} task`}
        icon={ListTodo}
      />

      <TaskSheet tasks={tasks} projectId={project.id} />
    </div>
  );
}