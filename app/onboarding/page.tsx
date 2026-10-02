import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { redirect } from 'next/navigation';
import { OnboardingForm } from '@/components/onboarding/OnboardingForm';

export default async function OnboardingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const adminClient = createAdminClient();
  const { data: profile } = await (adminClient
    .from('profiles') as any)
    .select('org_id')
    .eq('id', user.id)
    .single();

  // JIKA SUDAH PUNYA ORGANISASI -> LANGSUNG KE DASHBOARD
  if (profile?.org_id) {
    redirect('/dashboard');
  }

  return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">Selamat Datang di ProManage</h1>
          <p className="text-gray-500 mt-2">Buat organisasi pertama Anda untuk mulai mengelola proyek</p>
        </div>
        <OnboardingForm />
      </div>
    </div>
  );
}