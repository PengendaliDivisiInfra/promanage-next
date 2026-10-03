import { notFound } from 'next/navigation';
import { getProjectMembers, getProjectInvites } from '@/lib/invites/queries';
import { createClient } from '@/lib/supabase/server';
import { InviteDialog } from '@/components/invites/invite-dialog';
import { MemberList } from '@/components/invites/member-list';
import { InviteList } from '@/components/invites/invite-list';

export default async function MembersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: projectId } = await params;

  const supabase = await createClient();
  const { data: project } = await supabase
    .from('projects')
    .select('id, name, code')
    .eq('id', projectId)
    .single();

  if (!project) notFound();

  const [members, invites] = await Promise.all([
    getProjectMembers(projectId),
    getProjectInvites(projectId),
  ]);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Anggota Proyek</h1>
          <p className="text-sm text-muted-foreground">
            {project.name} {project.code ? '(' + project.code + ')' : ''}
          </p>
        </div>
        <InviteDialog projectId={projectId} />
      </div>

      <MemberList projectId={projectId} members={members} />
      <InviteList projectId={projectId} invites={invites} />
    </div>
  );
}
