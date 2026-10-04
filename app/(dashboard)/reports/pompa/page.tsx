import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { getCurrentProfile } from '@/lib/supabase/queries';
import { PageHeader } from '@/components/shared/page-header';
import Link from 'next/link';
import { FolderKanban } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function PompaIndexPage() {
  const profile = await getCurrentProfile();
  if (!profile?.id) redirect('/login');

  const admin = createAdminClient();

  // Ambil semua project yang user akses
  const { data: members } = await (admin.from('project_members') as any)
    .select(`
      project_id,
      role,
      project:projects (id, code, name)
    `)
    .eq('user_id', profile.id);

  const projects = (members || [])
    .map((m: any) => m.project)
    .filter(Boolean);

  // Kalau cuma 1 project, redirect langsung
  if (projects.length === 1) {
    redirect('/reports/pompa/' + projects[0].id);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Simulator Head Loss Pompa"
        description="Pilih project untuk memulai simulasi sistem perpipaan"
      />

      {projects.length === 0 ? (
        <div className="text-center py-12 border border-dashed rounded-md">
          <FolderKanban className="h-10 w-10 mx-auto mb-3 text-gray-400" />
          <p className="text-sm font-medium">Belum ada project</p>
          <Link href="/settings/projects/new" className="text-xs text-blue-600 mt-2 inline-block">
            Buat project baru
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p: any) => (
            <Link
              key={p.id}
              href={'/reports/pompa/' + p.id}
              className="border rounded-md p-4 bg-white hover:bg-blue-50 hover:border-blue-300 transition-colors"
            >
              <div className="text-xs font-mono text-blue-600 font-semibold mb-1">
                {p.code}
              </div>
              <div className="text-sm font-medium text-gray-800">{p.name}</div>
              <div className="text-[11px] text-gray-500 mt-2">
                Klik untuk buka simulator
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}