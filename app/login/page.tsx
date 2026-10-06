export const dynamic = 'force-dynamic';

import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { CheckCircle2, Calculator, FileText } from 'lucide-react';
import { LoginButton } from './LoginButton';

export default async function LoginPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('id', user.id)
      .single();

    if (profile?.org_id) redirect('/dashboard');
    redirect('/onboarding');
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-900">
      {/* Decorative blobs */}
      <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-emerald-400/20 blur-3xl" />
      <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-teal-400/15 blur-3xl" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-[400px] w-[400px] rounded-full bg-white/5 blur-3xl" />

      {/* Subtle grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">

        {/* === BRANDING BLOCK === */}
        <div className="flex flex-col items-center text-center mb-10 animate-in fade-in slide-in-from-top-4 duration-700">

          {/* Logo in white container */}
          <div className="mb-6 h-24 w-24 rounded-2xl bg-white shadow-2xl ring-1 ring-white/20 flex items-center justify-center p-2">
            <Image
              src="/logo-divisi-infrastruktur.jpeg"
              alt="Divisi Infrastruktur"
              width={80}
              height={80}
              className="object-contain"
              priority
            />
          </div>

          {/* Brand text */}
          <div className="flex flex-col items-center gap-1.5 mb-8">
            <div className="flex items-center gap-3">
              <div className="h-px w-8 bg-emerald-200/60" />
              <div className="text-[11px] font-semibold text-emerald-200 uppercase tracking-[0.3em]">
                Divisi
              </div>
              <div className="h-px w-8 bg-emerald-200/60" />
            </div>
            <div className="text-2xl font-extrabold text-white tracking-[0.15em] leading-none">
              INFRASTRUKTUR
            </div>
          </div>

          {/* Hero headline */}
          <h1 className="max-w-2xl text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-[1.15] mb-4">
            Kelola Proyek Konstruksi SDA
            <br />
            <span className="bg-gradient-to-r from-emerald-200 to-teal-100 bg-clip-text text-transparent">
              Standar PUPR
            </span>
          </h1>

          <p className="max-w-xl text-base text-emerald-50/80 leading-relaxed">
            Platform terintegrasi sesuai SE DJBK No. 47/SE/Dk/2026
          </p>
        </div>

        {/* === FLOATING LOGIN CARD === */}
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">

          <div className="relative rounded-2xl bg-white/95 backdrop-blur-xl shadow-2xl ring-1 ring-white/40 p-8">

            {/* Card header */}
            <div className="text-center mb-7">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Selamat Datang Kembali
              </h2>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                Sign in untuk melanjutkan ke dashboard
              </p>
            </div>

            {/* Login button */}
            <Suspense fallback={<div className="h-12 rounded-lg bg-slate-100 animate-pulse" />}>
              <LoginButton />
            </Suspense>

            {/* Trust footer */}
            <div className="mt-6 pt-5 border-t border-slate-100 text-center">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Dengan sign in, Anda menyetujui{' '}
                <span className="text-slate-600 underline decoration-dotted underline-offset-2">Syarat Layanan</span>
                {' '}dan{' '}
                <span className="text-slate-600 underline decoration-dotted underline-offset-2">Kebijakan Privasi</span>
              </p>
            </div>
          </div>

          {/* Card glow */}
          <div className="absolute inset-0 -z-10 rounded-2xl bg-emerald-400/20 blur-2xl scale-95" />
        </div>

        {/* === VALUE PROPS STRIP === */}
        <div className="mt-10 w-full max-w-3xl animate-in fade-in duration-700 delay-300">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
            {[
              { icon: CheckCircle2, label: 'AHSP 508 item', sub: 'SE 47/2026' },
              { icon: Calculator, label: 'Resource Explosion', sub: 'HSD Override' },
              { icon: FileText, label: 'RAB + PDF', sub: 'Otomatis dengan logo' },
            ].map(({ icon: Icon, label, sub }) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 px-4 py-3"
              >
                <div className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-emerald-100" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">{label}</div>
                  <div className="text-[11px] text-emerald-100/70 truncate">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* === COPYRIGHT === */}
        <div className="mt-10 text-center animate-in fade-in duration-700 delay-500">
          <div className="text-xs text-emerald-100/60 flex items-center gap-2 justify-center">
            <span>© 2026 Divisi Infrastruktur</span>
            <span className="h-1 w-1 rounded-full bg-emerald-300/50" />
            <span>ProManage Platform</span>
          </div>
        </div>
      </div>
    </div>
  );
}