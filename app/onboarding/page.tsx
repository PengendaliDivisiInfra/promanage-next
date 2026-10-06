export const dynamic = 'force-dynamic';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import { OnboardingForm } from '@/components/onboarding/OnboardingForm';
import { CheckCircle2, Calculator, FileText, ShieldCheck } from 'lucide-react';

export default async function OnboardingPage() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const { data: profile } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('id', user.id)
      .single();

    if (profile?.org_id) {
      redirect('/dashboard');
    }
  } catch (error) {
    console.error('Error checking onboarding status:', error);
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.15fr,1fr]">
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white overflow-hidden">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-16">
            <div className="h-14 w-14 rounded-xl bg-white shadow-lg flex items-center justify-center p-1.5">
              <Image
                src="/logo-divisi-infrastruktur.jpeg"
                alt="Divisi Infrastruktur"
                width={48}
                height={48}
                className="object-contain"
                priority
              />
            </div>
            <div>
              <div className="text-[10px] font-semibold text-emerald-200/90 uppercase tracking-[0.2em]">
                Divisi
              </div>
              <div className="text-xl font-bold tracking-tight leading-tight">
                Infrastruktur
              </div>
            </div>
          </div>

          <h1 className="text-4xl font-bold leading-tight mb-4 tracking-tight">
            Kelola Proyek Konstruksi SDA<br />
            <span className="text-emerald-200">Standar PUPR</span>
          </h1>
          <p className="text-emerald-50/90 text-base max-w-lg leading-relaxed">
            Platform terintegrasi untuk perencanaan, penjadwalan, dan estimasi
            biaya proyek konstruksi bidang Sumber Daya Air — sesuai SE DJBK
            No. 47/SE/Dk/2026.
          </p>
        </div>

        <div className="relative z-10 space-y-4 max-w-md">
          {[
            { icon: CheckCircle2, text: 'AHSP lengkap 508 item SE 47/2026' },
            { icon: Calculator, text: 'Resource Explosion + HSD Override' },
            { icon: FileText, text: 'RAB otomatis + PDF dengan logo perusahaan' },
            { icon: ShieldCheck, text: 'Workspace privat multi-tenant' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-start gap-3">
              <div className="h-6 w-6 rounded-md bg-white/10 border border-white/15 flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="h-3.5 w-3.5 text-emerald-100" />
              </div>
              <span className="text-sm text-emerald-50/95">{text}</span>
            </div>
          ))}
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-emerald-100/70 pt-8 border-t border-white/10">
          <span>© 2026 Divisi Infrastruktur</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
            ProManage Platform
          </span>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12 bg-slate-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="h-12 w-12 rounded-xl bg-white shadow flex items-center justify-center p-1">
              <Image
                src="/logo-divisi-infrastruktur.jpeg"
                alt="Divisi Infrastruktur"
                width={40}
                height={40}
                className="object-contain"
              />
            </div>
            <div>
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.2em]">
                Divisi
              </div>
              <div className="text-base font-bold text-slate-900 leading-tight">
                Infrastruktur
              </div>
            </div>
          </div>

          <div className="mb-8">
            <div className="inline-flex items-center gap-2 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1 mb-4">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Setup Workspace Baru
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Buat Organisasi Anda
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Workspace adalah ruang kerja privat Anda. Semua proyek, resource,
              dan data tim akan terisolasi di dalamnya.
            </p>
          </div>

          <OnboardingForm />

          <div className="mt-8 pt-6 border-t border-slate-200 text-center">
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Dengan melanjutkan, Anda menyetujui <span className="text-slate-600 underline decoration-dotted">Syarat Layanan</span> dan <span className="text-slate-600 underline decoration-dotted">Kebijakan Privasi</span> ProManage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}