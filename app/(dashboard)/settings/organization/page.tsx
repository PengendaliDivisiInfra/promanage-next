import { redirect } from 'next/navigation';
import { getCurrentOrganization, getCurrentProfile } from '@/lib/supabase/queries';
import { OrganizationForm } from '@/components/settings/organization-form';
import { OrganizationMembers } from '@/components/settings/organization-members';
import { getOrganizationMembers } from '@/lib/org/members';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function OrganizationSettingsPage() {
  const [org, profile] = await Promise.all([
    getCurrentOrganization(),
    getCurrentProfile(),
  ]);

  // Server-side guard: member tidak boleh akses
  if (profile?.role === 'member') {
    redirect('/dashboard');
  }

  if (!org) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Organisasi tidak ditemukan</CardTitle>
          <CardDescription>Anda belum tergabung dalam organisasi</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  // Admin read-only: hanya owner yang bisa edit org profile
  const canEdit = profile?.role === 'owner';
  const canManageMembers = profile?.role === 'owner';
  const members = await getOrganizationMembers();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Organisasi</CardTitle>
          <CardDescription>
            Informasi organisasi / perusahaan Anda
            {profile?.role === 'admin' && (
              <span className="ml-2 text-xs text-blue-600">(read-only)</span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OrganizationForm organization={org} canEdit={canEdit} />
        </CardContent>
      </Card>

      <OrganizationMembers
        members={members}
        currentUserId={profile?.id || ''}
        canManage={canManageMembers}
      />
    </div>
  );
}
