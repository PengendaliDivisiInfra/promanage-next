export const revalidate = 60;
import { getCurrentProject } from '@/lib/supabase/project';
import EVMClient from './EVMClient';

export const dynamic = 'force-dynamic';

export default async function EVMPage() {
  const project = await getCurrentProject();
  return <EVMClient key={project?.id || 'no-project'} projectId={project?.id || ''} />;
}
