import { getCurrentOrganization, getCurrentProfile } from '@/lib/supabase/queries';
import { OrganizationForm } from '@/components/settings/organization-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function OrganizationSettingsPage() {
  const [org, profile] = await Promise.all([
    getCurrentOrganization(),
    getCurrentProfile(),
  ]);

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

  const canEdit = profile?.role === 'owner' || profile?.role === 'admin';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Organisasi</CardTitle>
        <CardDescription>
          Informasi organisasi / perusahaan Anda
        </CardDescription>
      </CardHeader>
      <CardContent>
        <OrganizationForm organization={org} canEdit={canEdit} />
      </CardContent>
    </Card>
  );
}