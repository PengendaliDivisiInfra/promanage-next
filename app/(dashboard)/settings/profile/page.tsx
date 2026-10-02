import { getCurrentProfile } from '@/lib/supabase/queries';
import { ProfileForm } from '@/components/settings/profile-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function ProfileSettingsPage() {
  const profile = await getCurrentProfile();

  if (!profile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Profile tidak ditemukan</CardTitle>
          <CardDescription>Silakan refresh halaman atau login ulang</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          Informasi pribadi Anda di ProManage
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ProfileForm profile={profile} />
      </CardContent>
    </Card>
  );
}