'use client';

import { useState } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { PremiumBackground } from '@/components/auth/premium-background';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard, Calendar, ListTodo, Activity, Package, FileText,
  TrendingUp, AlertTriangle, DollarSign, Search, Bell, User, ChevronDown,
  Sun, Moon, Monitor,
} from 'lucide-react';
import { cn } from '@/lib/utils';

function PaletteChip({ label, light, dark, hexLight, hexDark }: {
  label: string; light: string; dark: string; hexLight: string; hexDark: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-28 text-[11px] font-mono text-muted-foreground">{label}</span>
      <div className="h-12 w-20 rounded-md border flex flex-col justify-end p-1.5 text-[9px] font-mono font-semibold" style={{ background: light, color: '#0f172a' }}>
        {hexLight}
      </div>
      <div className="h-12 w-20 rounded-md border flex flex-col justify-end p-1.5 text-[9px] font-mono font-semibold" style={{ background: dark, color: '#e2e8f0' }}>
        {hexDark}
      </div>
    </div>
  );
}

export default function ThemePreviewPage() {
  const [tab, setTab] = useState<'palette' | 'login' | 'dashboard' | 'tasksheet'>('palette');

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div>
            <h1 className="text-lg font-bold">Theme Preview</h1>
            <p className="text-[11px] text-muted-foreground">
              Toggle tema di kanan untuk cek light/dark. Semua komponen di bawah pakai tokens asli dari app.
            </p>
          </div>
          <ThemeToggle />
        </div>
        <div className="mx-auto flex max-w-6xl gap-1 px-4 pb-2">
          {(['palette', 'login', 'dashboard', 'tasksheet'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent',
              )}
            >
              {t === 'tasksheet' ? 'Task Sheet' : t}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        {/* ==================== PALETTE ==================== */}
        {tab === 'palette' && (
          <section className="space-y-6">
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Palette</h2>
              <div className="space-y-3 rounded-lg border bg-card p-4">
                <PaletteChip label="Background" light="#ffffff" dark="#0f1a2e" hexLight="#FFFFFF" hexDark="#0F1A2E" />
                <PaletteChip label="Surface / Card" light="#ffffff" dark="#1a2540" hexLight="#FFFFFF" hexDark="#1A2540" />
                <PaletteChip label="Surface Muted" light="#f8fafc" dark="#15203a" hexLight="#F8FAFC" hexDark="#15203A" />
                <PaletteChip label="Sidebar" light="#f8fafc" dark="#0a0f1e" hexLight="#F8FAFC" hexDark="#0A0F1E" />
                <PaletteChip label="Border" light="#e2e8f0" dark="#2a3a5a" hexLight="#E2E8F0" hexDark="#2A3A5A" />
                <PaletteChip label="Primary" light="#059669" dark="#10b981" hexLight="#059669" hexDark="#10B981" />
                <PaletteChip label="Text" light="#0f172a" dark="#e2e8f0" hexLight="#0F172A" hexDark="#E2E8F0" />
                <PaletteChip label="Text Muted" light="#64748b" dark="#94a3b8" hexLight="#64748B" hexDark="#94A3B8" />
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Buttons & Badges</h2>
              <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-card p-4">
                <Button>Primary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">AKTIF</span>
                <span className="rounded px-2 py-0.5 text-[10px] font-semibold bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">WARNING</span>
                <span className="rounded px-2 py-0.5 text-[10px] font-semibold bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300">KRITIS</span>
                <span className="rounded px-2 py-0.5 text-[10px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">INFO</span>
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Theme Toggle Variants</h2>
              <div className="flex flex-wrap items-center gap-6 rounded-lg border bg-card p-4">
                <div className="space-y-2">
                  <div className="text-[10px] text-muted-foreground">Pill (3-mode)</div>
                  <ThemeToggle variant="pill" />
                </div>
                <div className="space-y-2">
                  <div className="text-[10px] text-muted-foreground">Icon only</div>
                  <ThemeToggle variant="icon" />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ==================== LOGIN ==================== */}
        {tab === 'login' && (
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Halaman /Login — Background Premium
            </h2>
            <div className="overflow-hidden rounded-lg border shadow-sm">
              <PremiumBackground>
                <div className="flex min-h-screen items-center justify-center p-6">
                  <div className="w-full max-w-sm space-y-6 rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-md shadow-2xl">
                    {/* Logo */}
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg border-2 border-slate-300 bg-gradient-to-b from-emerald-500 to-emerald-700 p-1 text-center text-[8px] font-bold leading-tight text-white">
                        DIVISI<br/>INFRA
                      </div>
                      <div className="text-center">
                        <h3 className="text-lg font-bold text-white">Masuk ke ProManage</h3>
                        <p className="text-[11px] text-slate-300">Gunakan akun organisasi Anda</p>
                      </div>
                    </div>
                    {/* Form */}
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-200">Email</label>
                        <input
                          type="email"
                          placeholder="email@organisasi.com"
                          className="w-full rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-200">Password</label>
                        <input
                          type="password"
                          placeholder="••••••••"
                          className="w-full rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                        />
                      </div>
                      <button
                        type="button"
                        className="w-full rounded-md bg-gradient-to-br from-emerald-500 to-emerald-600 px-3 py-2 text-sm font-semibold text-white shadow-lg hover:from-emerald-400 hover:to-emerald-500"
                      >
                        Masuk
                      </button>
                    </div>
                    <div className="text-center text-[10px] text-slate-400">
                      Preview statis — form login asli di /login
                    </div>
                  </div>
                </div>
              </PremiumBackground>
            </div>
          </section>
        )}

        {/* ==================== DASHBOARD ==================== */}
        {tab === 'dashboard' && (
          <section className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Dashboard Snippet (komponen asli)
            </h2>
            <div className="grid gap-4 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Proyek', value: '3', sub: 'Proyek Aktif', grad: 'from-emerald-500 to-emerald-700', Icon: LayoutDashboard },
                { label: 'Total Task', value: '120', sub: 'Terdaftar', grad: 'from-blue-500 to-blue-700', Icon: ListTodo },
                { label: 'Task Kritis', value: '22', sub: 'Warning State', grad: 'from-red-500 to-red-700', Icon: AlertTriangle },
                { label: 'Total Biaya', value: 'Rp 5.5M', sub: 'Rencana Anggaran', grad: 'from-slate-500 to-slate-700', Icon: DollarSign },
              ].map((c) => (
                <div key={c.label} className={cn('relative overflow-hidden rounded-lg bg-gradient-to-br p-4 text-white shadow-md', c.grad)}>
                  <div className="text-[10px] font-semibold uppercase tracking-wider opacity-80">{c.label}</div>
                  <div className="mt-1 text-2xl font-bold">{c.value}</div>
                  <div className="text-[11px] opacity-80">{c.sub}</div>
                  <c.Icon className="absolute right-3 top-3 h-8 w-8 opacity-20" />
                </div>
              ))}
            </div>

            <div className="rounded-lg border bg-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">TOTAL RAB (RENCANA PUPR)</h3>
                <span className="text-[10px] text-muted-foreground">Ringkasan</span>
              </div>
              <div className="space-y-2">
                <div className="rounded-md bg-blue-600 px-3 py-2 text-sm font-mono font-semibold text-white">Rp 5.568.408.783</div>
                <div className="text-[11px] text-muted-foreground">TOTAL RAP (RENCANA PELAKSANAAN)</div>
                <div className="rounded-md bg-amber-600 px-3 py-2 text-sm font-mono font-semibold text-white">Rp 5.568.408.783</div>
                <div className="text-[11px] text-muted-foreground">TOTAL COST LAP (REALISASI)</div>
                <div className="flex items-center justify-between rounded-md bg-emerald-700 px-3 py-2 text-sm font-mono font-semibold text-white">
                  <span>Rp 49.095.000</span>
                  <span className="text-[10px] opacity-80">+99.12% vs RAP</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ==================== TASK SHEET ==================== */}
        {tab === 'tasksheet' && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Task Sheet Snippet
            </h2>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full text-xs">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">ID</th>
                    <th className="px-3 py-2 text-left font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">Task Name</th>
                    <th className="px-3 py-2 text-center font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">Dur</th>
                    <th className="px-3 py-2 text-left font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">Start</th>
                    <th className="px-3 py-2 text-right font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">Cost (RAB)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b hover:bg-accent/40">
                    <td className="px-3 py-2 font-mono text-[11px] text-cyan-600 dark:text-cyan-400">T101</td>
                    <td className="px-3 py-2">Mobilisasi Alat Berat</td>
                    <td className="px-3 py-2 text-center font-mono">30d</td>
                    <td className="px-3 py-2 font-mono text-[10px]">15 Apr 2026</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-blue-600 dark:text-blue-400">Rp 92.411</td>
                  </tr>
                  <tr className="border-b bg-muted/30 hover:bg-accent/40">
                    <td className="px-3 py-2 font-mono text-[11px] text-cyan-600 dark:text-cyan-400">T102</td>
                    <td className="px-3 py-2">Demobilisasi Alat Berat</td>
                    <td className="px-3 py-2 text-center font-mono">25d</td>
                    <td className="px-3 py-2 font-mono text-[10px]">1 Mei 2026</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-blue-600 dark:text-blue-400">Rp 92.411</td>
                  </tr>
                  <tr className="border-b hover:bg-accent/40">
                    <td className="px-3 py-2 font-mono text-[11px] text-cyan-600 dark:text-cyan-400">T111</td>
                    <td className="px-3 py-2">Papan Nama Proyek</td>
                    <td className="px-3 py-2 text-center font-mono">10d</td>
                    <td className="px-3 py-2 font-mono text-[10px]">15 Apr 2026</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-blue-600 dark:text-blue-400">Rp 92.411</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Snippet sederhana. Task Sheet asli (dengan FormulaBar + paste) di /tasks.
            </p>
          </section>
        )}
      </main>

      <footer className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-4 text-center text-[11px] text-muted-foreground">
          Preview environment — Session 40S. Toggle tema di atas. Setelah approve, akan di-rollout ke seluruh app.
        </div>
      </footer>
    </div>
  );
}