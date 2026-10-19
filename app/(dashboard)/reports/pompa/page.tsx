export const revalidate = 60;
import { redirect } from 'next/navigation';
import { getCurrentProject } from '@/lib/supabase/project';

export const dynamic = 'force-dynamic';

export default async function PompaIndexPage() {
  const project = await getCurrentProject();

  if (!project) {
    redirect('/settings/projects/new');
  }

  redirect(`/reports/pompa/${project.id}`);
}
