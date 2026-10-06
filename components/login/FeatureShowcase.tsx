'use client';

import { useState } from 'react';
import { X, Zap, ShieldCheck, FileText, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type FeatureKey = 'hemat' | 'standar' | 'output';

export function FeatureShowcase() {
  const [activeModal, setActiveModal] = useState<FeatureKey | null>(null);

  return (
    <>
      {/* Section header */}
      <div className="text-center mb-6">
        <div className="text-[10px] font-semibold text-emerald-200/70 uppercase tracking-[0.3em] mb-2">
          Fitur Unggulan
        </div>
        <div className="text-base font-bold text-white">
          Satu platform, semua yang Anda butuhkan
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setActiveModal(f.key)}
              className={cn(
                'group relative text-left rounded-2xl p-5 transition-all duration-200',
                'bg-white/10 backdrop-blur-md border border-white/15',
                'hover:bg-white/15 hover:border-white/25 hover:-translate-y-0.5',
                'hover:shadow-2xl hover:shadow-emerald-900/30',
              )}
            >
              {/* Icon */}
              <div className="h-11 w-11 rounded-xl bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center mb-4">
                <Icon className="h-5 w-5 text-emerald-100" />
              </div>

              {/* Headline */}
              <div className="text-lg font-bold text-white mb-1.5 tracking-tight">
                {f.headline}
              </div>
              <div className="text-sm text-emerald-50/80 leading-relaxed mb-4">
                {f.sub}
              </div>

              {/* Bullet points */}
              <div className="space-y-1.5 mb-5">
                {f.bullets.map((b) => (
                  <div key={b} className="flex items-center gap-2 text-xs text-emerald-50/90">
                    <div className="h-1 w-1 rounded-full bg-emerald-300 shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200 group-hover:text-emerald-100 group-hover:gap-2.5 transition-all">
                <span>Lihat contoh</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Modal */}
      {activeModal && (
        <PreviewModal
          feature={FEATURES.find((f) => f.key === activeModal)!}
          onClose={() => setActiveModal(null)}
        />
      )}
    </>
  );
}

// ============================================================
// DATA
// ============================================================
const FEATURES = [
  {
    key: 'hemat' as const,
    icon: Zap,
    headline: 'Hemat Waktu',
    sub: 'Hitung AHSP otomatis dalam 1 klik, tanpa Excel manual.',
    bullets: ['8 detik vs 2 jam manual', 'Auto-detect rumus PUPR', 'Hasil konsisten & akurat'],
  },
  {
    key: 'standar' as const,
    icon: ShieldCheck,
    headline: 'Standar PUPR',
    sub: 'Compliance penuh SE DJBK No. 47/SE/Dk/2026 untuk proyek SDA.',
    bullets: ['508 AHSP verified', '110 HSD + auto-konversi', 'Auto-cap overhead 15%'],
  },
  {
    key: 'output' as const,
    icon: FileText,
    headline: 'Output Profesional',
    sub: 'PDF siap cetak & tanda tangan lengkap dengan logo Anda.',
    bullets: ['Cover + logo perusahaan', 'Lembar pengesahan', 'Rekap RAB / RAP / LAP'],
  },
];

// ============================================================
// MODAL
// ============================================================
function PreviewModal({
  feature,
  onClose,
}: {
  feature: (typeof FEATURES)[number];
  onClose: () => void;
}) {
  const Icon = feature.icon;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-slate-900 ring-1 ring-white/20 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur border-b border-white/10 px-6 py-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center shrink-0">
              <Icon className="h-5 w-5 text-emerald-100" />
            </div>
            <div>
              <div className="text-lg font-bold text-white leading-tight">{feature.headline}</div>
              <div className="text-xs text-slate-400">{feature.sub}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {feature.key === 'hemat' && <PreviewHemat />}
          {feature.key === 'standar' && <PreviewStandar />}
          {feature.key === 'output' && <PreviewOutput />}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-slate-900/95 backdrop-blur border-t border-white/10 px-6 py-3 flex items-center justify-between text-xs">
          <span className="text-slate-400">Contoh dari data proyek nyata</span>
          <button
            type="button"
            onClick={onClose}
            className="font-semibold text-emerald-300 hover:text-emerald-200 transition-colors"
          >
            Tutup →
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PREVIEW 1 — HEMAT WAKTU
// ============================================================
function PreviewHemat() {
  return (
    <div className="space-y-4">
      <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
        Alur Kerja · 3 Langkah
      </div>

      {/* Step 1 */}
      <div className="flex gap-3">
        <div className="h-7 w-7 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-xs font-bold text-emerald-300 shrink-0">
          1
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-white mb-1">Pilih Task dari RAB</div>
          <div className="rounded-lg bg-slate-800/60 border border-white/10 p-3 font-mono text-xs text-slate-300">
            <div className="text-slate-500 text-[10px] mb-1">T.32 — dari 62 task</div>
            <div className="text-white">Galian tanah keras 323 m³</div>
          </div>
        </div>
      </div>

      {/* Step 2 */}
      <div className="flex gap-3">
        <div className="h-7 w-7 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-xs font-bold text-emerald-300 shrink-0">
          2
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-white mb-1">
            Pilih AHSP <span className="text-emerald-300">— auto-match 508 item</span>
          </div>
          <div className="rounded-lg bg-slate-800/60 border border-white/10 p-3 font-mono text-xs text-slate-300">
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-emerald-500/30 text-emerald-200 px-1.5 py-0.5 rounded text-[10px] font-bold">
                A.1.01.b1.3
              </span>
              <span className="text-slate-500 text-[10px]">m³</span>
            </div>
            <div className="text-white">Penggalian 1m³ batu sedalam &gt; 2m s.d. 3m</div>
          </div>
        </div>
      </div>

      {/* Step 3 — Result */}
      <div className="flex gap-3">
        <div className="h-7 w-7 rounded-lg bg-emerald-500 border border-emerald-400 flex items-center justify-center text-xs font-bold text-white shrink-0">
          ✓
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-white mb-1">
            Klik &quot;Resource Explosion&quot; <span className="text-emerald-300">— 1 detik</span>
          </div>
          <div className="rounded-lg bg-emerald-950/40 border border-emerald-500/30 p-3 font-mono text-xs space-y-1.5">
            <div className="text-[10px] text-emerald-300/70 uppercase tracking-wider mb-2">
              Resource Auto-Generated:
            </div>
            <div className="flex items-center justify-between text-emerald-50">
              <span>L.01 Pekerja</span>
              <span className="font-bold">1,332.38 OH</span>
            </div>
            <div className="flex items-center justify-between text-emerald-50">
              <span>L.04 Mandor</span>
              <span className="font-bold">133.4 OH</span>
            </div>
            <div className="flex items-center justify-between text-emerald-50">
              <span>E.11.a Excavator</span>
              <span className="font-bold">161.5 Jam</span>
            </div>
          </div>
        </div>
      </div>

      {/* Result banner */}
      <div className="rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-400/40 p-4 flex items-center justify-between">
        <div>
          <div className="text-[10px] text-emerald-300 uppercase tracking-widest font-semibold mb-0.5">
            Total Waktu
          </div>
          <div className="text-2xl font-bold text-white leading-none">
            ⚡ 8 detik
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mb-0.5">
            vs Manual
          </div>
          <div className="text-lg font-semibold text-slate-500 line-through leading-none">
            ~2 jam
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PREVIEW 2 — STANDAR PUPR
// ============================================================
function PreviewStandar() {
  return (
    <div className="space-y-4">
      <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
        Detail AHSP · Format SE DJBK
      </div>

      {/* Header AHSP */}
      <div className="rounded-lg bg-slate-800/60 border border-white/10 p-3 font-mono text-xs">
        <div className="flex items-center gap-2 mb-1">
          <span className="bg-emerald-500/30 text-emerald-200 px-1.5 py-0.5 rounded text-[10px] font-bold">
            A.1.01.a.1
          </span>
          <span className="text-slate-500 text-[10px]">m² · SDA-01 · Normatif</span>
        </div>
        <div className="text-white text-[11px]">
          1m² Pembersihan dan pengupasan permukaan tanah (striping) s.d. tanaman ∅ 2 cm
        </div>
      </div>

      {/* Breakdown */}
      <div className="rounded-lg bg-slate-800/60 border border-white/10 overflow-hidden">
        {/* A. TENAGA */}
        <div className="px-3 py-2 bg-slate-700/40 border-b border-white/10">
          <div className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest">
            A. Tenaga
          </div>
        </div>
        <div className="px-3 py-2 space-y-1 font-mono text-[11px]">
          <Row code="L.01" name="Pekerja" qty="0.5295 OH" price="22,428" total="11,875.93" />
          <Row code="L.02" name="Tukang" qty="0.0882 OH" price="22,857" total="2,016.00" />
          <Row code="L.04" name="Mandor" qty="0.0530 OH" price="25,000" total="1,325.00" />
          <div className="flex items-center justify-between pt-1.5 mt-1.5 border-t border-white/10">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Subtotal A</span>
            <span className="font-bold text-emerald-300">Rp 15,216.93</span>
          </div>
        </div>

        {/* B. BAHAN (compressed) */}
        <div className="px-3 py-2 bg-slate-700/40 border-y border-white/10">
          <div className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest">
            B. Bahan
          </div>
        </div>
        <div className="px-3 py-2 space-y-1 font-mono text-[11px]">
          <Row code="M.05.a" name="Baja tulangan" qty="50.265 kg" price="10,441.80" total="524,861.25" />
          <div className="flex items-center justify-between pt-1.5 mt-1.5 border-t border-white/10">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Subtotal B</span>
            <span className="font-bold text-emerald-300">Rp 1,306,728.75</span>
          </div>
        </div>

        {/* C. ALAT (compressed) */}
        <div className="px-3 py-2 bg-slate-700/40 border-y border-white/10">
          <div className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest">
            C. Peralatan
          </div>
        </div>
        <div className="px-3 py-2 space-y-1 font-mono text-[11px]">
          <Row code="E.11.a" name="Concrete Vibrator" qty="0.00159 Jam" price="120,000" total="190.80" />
          <div className="flex items-center justify-between pt-1.5 mt-1.5 border-t border-white/10">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Subtotal C</span>
            <span className="font-bold text-emerald-300">Rp 5,000.80</span>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="space-y-2">
        <SummaryRow label="D. Jumlah A + B + C" value="Rp 1,326,946.48" />
        <SummaryRow label="E1. Biaya Umum (3%)" value="Rp 39,808.39" muted />
        <SummaryRow label="E2. Keuntungan (7%)" value="Rp 92,886.25" muted />
        <SummaryRow label="E. Total Overhead" value="Rp 132,694.64" />
        <div className="rounded-lg bg-gradient-to-r from-emerald-500/25 to-teal-500/25 border border-emerald-400/40 p-3 flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-200 uppercase tracking-wider">
            F. Harga Satuan Pekerjaan
          </span>
          <span className="text-base font-bold text-white">Rp 1,459,641.00</span>
        </div>
      </div>

      {/* Compliance badges */}
      <div className="flex flex-wrap gap-2 pt-2">
        <Badge color="emerald">✓ SE 47/2026 Verified</Badge>
        <Badge color="emerald">✓ Auto-cap overhead 15%</Badge>
        <Badge color="emerald">✓ Format A–F lengkap</Badge>
      </div>
    </div>
  );
}

// ============================================================
// PREVIEW 3 — OUTPUT PROFESIONAL
// ============================================================
function PreviewOutput() {
  return (
    <div className="space-y-4">
      <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
        Preview PDF · RAB Document
      </div>

      {/* PDF Page Mockup */}
      <div className="rounded-lg bg-white shadow-2xl overflow-hidden">
        {/* PDF Header */}
        <div className="border-b-2 border-slate-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-lg">
              DI
            </div>
            <div>
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
                Divisi
              </div>
              <div className="text-sm font-bold text-slate-900 leading-tight">
                Infrastruktur
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest">Laporan</div>
            <div className="text-sm font-bold text-slate-900">Rencana Anggaran Biaya</div>
          </div>
        </div>

        {/* PDF Body */}
        <div className="px-6 py-4 space-y-3">
          <div className="text-xs space-y-1">
            <div className="flex gap-2">
              <span className="text-slate-500 w-20 shrink-0">Proyek</span>
              <span className="font-semibold text-slate-900">: Bendung Gerak Way Sekampung</span>
            </div>
            <div className="flex gap-2">
              <span className="text-slate-500 w-20 shrink-0">Kode</span>
              <span className="font-mono text-slate-900">: HK-BND-2026</span>
            </div>
            <div className="flex gap-2">
              <span className="text-slate-500 w-20 shrink-0">Lokasi</span>
              <span className="text-slate-900">: Kabupaten Pringsewu, Lampung</span>
            </div>
          </div>

          {/* RAB Table */}
          <div className="border border-slate-300 rounded overflow-hidden">
            <div className="bg-slate-800 text-white grid grid-cols-[60px_1fr_100px_120px] text-[10px] font-semibold">
              <div className="px-2 py-1.5 border-r border-slate-600">Kode</div>
              <div className="px-2 py-1.5 border-r border-slate-600">Uraian</div>
              <div className="px-2 py-1.5 border-r border-slate-600 text-right">Vol</div>
              <div className="px-2 py-1.5 text-right">Jumlah</div>
            </div>
            {[
              ['1', 'Pekerjaan Persiapan', '', 'Rp 342.5 jt'],
              ['1.1', '  Pembersihan lahan', '2 ha', 'Rp 45.2 jt'],
              ['1.2', '  Pengukuran & bouwplank', '1 ls', 'Rp 297.3 jt'],
              ['2', 'Pekerjaan Tanah', '', 'Rp 1.8 M'],
              ['3', 'Pekerjaan Struktur', '', 'Rp 3.4 M'],
            ].map(([kode, uraian, vol, jml], i) => (
              <div
                key={i}
                className={cn(
                  'grid grid-cols-[60px_1fr_100px_120px] text-[10px]',
                  i % 2 === 0 ? 'bg-white' : 'bg-slate-50',
                  'border-b border-slate-200 last:border-b-0',
                )}
              >
                <div className="px-2 py-1.5 border-r border-slate-200 font-mono text-slate-700">
                  {kode}
                </div>
                <div className={cn('px-2 py-1.5 border-r border-slate-200 text-slate-800', !vol && 'font-semibold')}>
                  {uraian}
                </div>
                <div className="px-2 py-1.5 border-r border-slate-200 text-right text-slate-600">
                  {vol}
                </div>
                <div className="px-2 py-1.5 text-right font-mono text-slate-900">
                  {jml}
                </div>
              </div>
            ))}
            <div className="bg-slate-900 text-white grid grid-cols-[60px_1fr_100px_120px] text-[11px] font-bold border-t-2 border-slate-900">
              <div className="px-2 py-2 col-span-3 border-r border-slate-600">
                TOTAL ANGGARAN BIAYA
              </div>
              <div className="px-2 py-2 text-right font-mono">Rp 5.56 M</div>
            </div>
          </div>

          {/* Signature */}
          <div className="pt-4 grid grid-cols-2 gap-6 text-[10px] text-slate-700">
            <div className="text-center">
              <div>Disetujui oleh,</div>
              <div className="h-12" />
              <div className="border-t border-slate-400 pt-1 font-semibold">
                (Owner / PPK)
              </div>
            </div>
            <div className="text-center">
              <div>Dibuat oleh,</div>
              <div className="h-12" />
              <div className="border-t border-slate-400 pt-1 font-semibold">
                (Konsultan / Kontraktor)
              </div>
            </div>
          </div>
        </div>

        {/* PDF Footer */}
        <div className="bg-slate-100 border-t border-slate-300 px-6 py-2 flex items-center justify-between text-[9px] text-slate-500">
          <span>Generated by ProManage · Session 38</span>
          <span>Page 1 of 5</span>
        </div>
      </div>

      {/* Feature badges */}
      <div className="flex flex-wrap gap-2">
        <Badge color="emerald">✓ Logo perusahaan custom</Badge>
        <Badge color="emerald">✓ Lembar pengesahan</Badge>
        <Badge color="emerald">✓ Rekap RAB / RAP / LAP</Badge>
        <Badge color="emerald">✓ Export Excel + PDF</Badge>
      </div>
    </div>
  );
}

// ============================================================
// HELPERS
// ============================================================
function Row({ code, name, qty, price, total }: { code: string; name: string; qty: string; price: string; total: string }) {
  return (
    <div className="grid grid-cols-[80px_1fr_90px_80px_100px] gap-2 text-[11px]">
      <span className="text-slate-500">{code}</span>
      <span className="text-slate-200 truncate">{name}</span>
      <span className="text-slate-400 text-right">{qty}</span>
      <span className="text-slate-400 text-right">@{price}</span>
      <span className="text-emerald-300 text-right font-semibold">{total}</span>
    </div>
  );
}

function SummaryRow({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className={cn(
      'flex items-center justify-between rounded-lg px-3 py-2 text-xs',
      muted ? 'bg-slate-800/40 border border-white/5' : 'bg-slate-800/70 border border-white/10',
    )}>
      <span className={cn('font-medium', muted ? 'text-slate-400' : 'text-slate-200')}>
        {label}
      </span>
      <span className={cn('font-mono font-semibold', muted ? 'text-slate-300' : 'text-white')}>
        {value}
      </span>
    </div>
  );
}

function Badge({ children, color }: { children: React.ReactNode; color: 'emerald' }) {
  const styles = {
    emerald: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200',
  };
  return (
    <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold border', styles[color])}>
      {children}
    </span>
  );
}