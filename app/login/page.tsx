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

        {/* === FEATURE SHOWCASE === */}
        <div className="mt-12 w-full max-w-4xl animate-in fade-in duration-700 delay-300">
          {/* Section header */}
          <div className="text-center mb-6">
            <div className="text-[10px] font-semibold text-emerald-200/70 uppercase tracking-[0.3em] mb-2">
              Fitur Unggulan
            </div>
            <div className="text-base font-bold text-white">
              Satu platform, semua yang Anda butuhkan
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {/* === CARD 1: AHSP === */}
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 hover:bg-white/15 transition-all duration-200">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-4 w-4 text-emerald-100" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">AHSP Lengkap</div>
                  <div className="text-[10px] text-emerald-100/70 truncate">508 item · SE 47/2026</div>
                </div>
              </div>
              <div className="rounded-lg bg-emerald-950/30 border border-white/10 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="bg-emerald-400/25 text-emerald-50 px-1.5 py-0.5 rounded">A.1.01.a.1</span>
                  <span className="text-emerald-100/60">m²</span>
                </div>
                <div className="text-[10px] text-emerald-50/90 leading-tight">
                  1m² Pembersihan &amp; pengupasan permukaan tanah
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-white/10">
                  <span className="text-[9px] text-emerald-100/60 uppercase tracking-wide">Harga Satuan</span>
                  <span className="text-[11px] font-bold text-emerald-50">Rp 1.355</span>
                </div>
              </div>
            </div>

            {/* === CARD 2: Resource Explosion === */}
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 hover:bg-white/15 transition-all duration-200">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center shrink-0">
                  <Calculator className="h-4 w-4 text-emerald-100" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">Resource Explosion</div>
                  <div className="text-[10px] text-emerald-100/70 truncate">Volume × Koefisien</div>
                </div>
              </div>
              <div className="rounded-lg bg-emerald-950/30 border border-white/10 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-emerald-50/90 font-mono truncate">L.01 Pekerja</span>
                  <span className="text-emerald-50 font-semibold shrink-0 ml-2">64.636 OH</span>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-emerald-50/90 font-mono truncate">L.04 Mandor</span>
                  <span className="text-emerald-50 font-semibold shrink-0 ml-2">6.455 OH</span>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-emerald-50/90 font-mono truncate">E.11.a Excavator</span>
                  <span className="text-emerald-50 font-semibold shrink-0 ml-2">3.458 Jam</span>
                </div>
                <div className="flex items-center gap-1 pt-1.5 border-t border-white/10">
                  <div className="h-3.5 w-3.5 rounded-full bg-emerald-400/30 flex items-center justify-center text-[7px] font-bold text-white">✓</div>
                  <span className="text-[9px] text-emerald-100/70">Auto-convert satuan</span>
                </div>
              </div>
            </div>

            {/* === CARD 3: RAB + PDF === */}
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 hover:bg-white/15 transition-all duration-200">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center shrink-0">
                  <FileText className="h-4 w-4 text-emerald-100" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">RAB Otomatis</div>
                  <div className="text-[10px] text-emerald-100/70 truncate">+ PDF dengan logo</div>
                </div>
              </div>
              <div className="rounded-lg bg-emerald-950/30 border border-white/10 p-2.5 space-y-1.5">
                <div className="text-[10px] font-semibold text-emerald-50/95 leading-tight">
                  Bendung Gerak Way Sekampung
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-white/10">
                  <span className="text-[9px] text-emerald-100/60 uppercase tracking-wide">Total Anggaran</span>
                  <span className="text-[11px] font-bold text-emerald-50">Rp 5,56 M</span>
                </div>
                <div className="flex items-center gap-1.5 pt-1.5 border-t border-white/10">
                  <div className="h-4 w-5 rounded bg-red-500/30 border border-red-300/40 flex items-center justify-center text-[7px] font-bold text-white">PDF</div>
                  <span className="text-[9px] text-emerald-100/70 truncate">Lembar pengesahan</span>
                </div>
              </div>
            </div>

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