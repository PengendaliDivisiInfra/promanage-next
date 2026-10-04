export const dynamic = 'force-dynamic';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { OnboardingForm } from '@/components/onboarding/OnboardingForm';

export default async function OnboardingPage() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    // Cek apakah user sudah punya organisasi (menggunakan RLS biasa, bukan admin)
    const { data: profile } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('id', user.id)
      .single();

    // JIKA SUDAH PUNYA ORGANISASI -> LANGSUNG KE DASHBOARD
    if (profile?.org_id) {
      redirect('/dashboard');
    }
  } catch (error) {
    // Jika terjadi error tak terduga (seperti koneksi), kita biarkan halaman ini ditampilkan
    // alih-alih membuat seluruh aplikasi crash (React error #441)
    console.error("Error checking onboarding status:", error);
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