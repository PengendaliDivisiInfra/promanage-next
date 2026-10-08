<div align="center">

# 🏗️ ProManage

**Manajemen Proyek Konstruksi Bidang Sumber Daya Air**

Aplikasi web multi-user & multi-project untuk perencanaan, penjadwalan, dan estimasi biaya proyek konstruksi SDA sesuai **SE DJBK No. 47/SE/Dk/2026** (Kementerian PUPR).

**🌐 Production:** https://promanage-next.engineringf.workers.dev

**📅 Last updated:** 2026-10-08 · **💰 Biaya:** Rp 0/bulan (Free Tier)

</div>

---

## 📑 Daftar Isi

**📖 Bagian I — Overview**
1. [Tentang Aplikasi](#1-tentang-aplikasi)
2. [Fitur Utama](#2-fitur-utama)
3. [Tech Stack](#3-tech-stack)

**⚙️ Bagian II — Operasional**
4. [Setup Lokal](#4-setup-lokal)
5. [Aturan Deploy (WAJIB)](#5-aturan-deploy-wajib)
6. [Akses & Kredensial](#6-akses--kredensial)

**🏛️ Bagian III — Arsitektur**
7. [Hierarki Data](#7-hierarki-data)
8. [Master vs Working Data](#8-master-vs-working-data)
9. [Struktur Database](#9-struktur-database)
10. [Alur Resource Explosion](#10-alur-resource-explosion)
11. [Struktur Folder](#11-struktur-folder)

**📊 Bagian IV — Progress & Roadmap**
12. [Status Fase (0–8)](#12-status-fase-08)
13. [Detail Fase 0–7](#13-detail-fase-07)
14. [Fase 8 — Backlog](#14-fase-8--backlog)
15. [Dokumentasi Terkait](#15-dokumentasi-terkait)

---

# 📖 Bagian I — Overview

## 1. Tentang Aplikasi

**ProManage** adalah platform manajemen proyek konstruksi SDA dengan dukungan:

- 🏢 **Multi-Tenant** — Satu instance untuk banyak organisasi
- 📁 **Multi-Project** — Isolasi data antar project
- 👥 **Multi-User** — Kolaborasi tim dengan role-based access
- 📐 **Standar PUPR** — AHSP & SMKK sesuai SE DJBK 47/2026
- ⚡ **Edge Deployment** — Cloudflare Workers global
- 🔄 **Realtime** — Live sync antar user

Dirancang untuk **kontraktor, konsultan, dan instansi** yang mengelola proyek irigasi, bendung, pengaman pantai, dan infrastruktur SDA lainnya.

**Biaya operasional:** Rp 0/bulan (Free Tier, scale sampai 1000+ user)

---

## 2. Fitur Utama

| Modul | Deskripsi | Status |
|---|---|:---:|
| 📋 **Task Management** | WBS hierarki, dependencies, realtime sync | ✅ |
| ⏱️ **CPM Scheduler** | Critical Path Method — 17 unit test passing | ✅ |
| 📊 **Gantt Chart** | Visualisasi jadwal interaktif, 3 zoom level | ✅ |
| 🧮 **AHSP Calculator** | 508 AHSP sesuai SE 47/2026 (317 verified + 191 estimated) | ✅ |
| 💰 **HSD Management** | 111 kode HSD (Upah / Bahan / Alat) | ✅ |
| 🔄 **Resource Explosion** | Auto-hitung resource dari Volume × Koefisien AHSP | ✅ |
| 🏢 **Multi-Project** | Isolasi data per project | ✅ |
| ⚙️ **Override System** | Harga HSD & density per project | ✅ |
| 📈 **Reports** | S-Curve, EVM, Lookahead, Export PDF/Excel | ✅ |
| 🔐 **Access Control** | Role-based (owner / member / viewer) | ✅ |

---

## 3. Tech Stack

### Frontend

| Layer | Teknologi |
|---|---|
| Framework | Next.js 16.3.8 (Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Tables | TanStack Table v8 |
| Charts | Chart.js + react-chartjs-2 |
| Export | ExcelJS + jsPDF |
| Icons | lucide-react |
| Toast | sonner |

### Backend & Infrastructure

| Layer | Teknologi |
|---|---|
| Database | Supabase (PostgreSQL + RLS) |
| Auth | Supabase Auth (Google OAuth) |
| Hosting | Cloudflare Workers via OpenNext v1.20.7 |
| Monitoring | Sentry |
| Testing | Vitest |
| CI/CD | GitHub Actions + Cloudflare Git Integration |
| Package Manager | pnpm v8.15.0 (JANGAN upgrade ke v10+) |

---

# ⚙️ Bagian II — Operasional

## 4. Setup Lokal

Langkah setup di terminal:

1. Clone repository:
   git clone https://github.com/PengendaliDivisiInfra/promanage-next.git
   cd promanage-next

2. Install dependencies (WAJIB pnpm v8):
   pnpm install

3. Setup environment:
   cp .env.example .env.local
   Isi kredensial Supabase & Sentry di .env.local

4. Jalankan development server:
   pnpm dev

5. Buka http://localhost:3000 di browser.

---

## 5. Aturan Deploy (WAJIB)

⚠️ Ikuti urutan ini dengan ketat. Deploy langsung tanpa build lokal akan gagal di Cloudflare.

### Urutan Deploy yang Benar

1. Build lokal dulu:
   pnpm build
   Pastikan output: Compiled successfully

2. Commit & push:
   git add .
   git commit -m "feat: ..."
   git push origin main

3. Tunggu 1-2 menit Cloudflare auto-build dari GitHub

### Yang TIDAK Boleh Dilakukan

| Larangan | Alasan |
|---|---|
| pnpm run deploy di Windows | Error EPERM symlink |
| npx opennextjs-cloudflare deploy di Windows | Sama, symlink issue |
| Edit .tsx via Set-Content / -replace PowerShell | Merusak emoji UTF-8 |
| Upgrade pnpm ke v10+ | Breaking changes di monorepo |

### Pola Edit File yang Benar

Edit file .md / .ts / .tsx via here-string PowerShell (UTF-8 no BOM).
JANGAN pakai Set-Content / -replace di source code (merusak emoji UTF-8).

PENTING: [System.IO.File]::WriteAllText memakai .NET CWD, bukan PowerShell CWD.
Selalu pakai Join-Path $ROOT absolute.

Pitfall yang sering terjadi:

| Trap | Fix |
|------|-----|
| Path [id] di New-Item dianggap character class | Pakai [System.IO.Directory]::CreateDirectory() |
| Path (dashboard) di git add jadi command grouping | Pakai single quote: app/(dashboard)/... |
| WriteAllText cari file relatif ke .NET CWD | Selalu JOIN-PATH dengan $ROOT absolute |

Rules coding:

- Hindari Unicode di source code (kecuali komentar)
- JSX escape < jadi &lt;
- Cast (supabase as any) untuk kolom baru
- Server action file (use server): HANYA boleh export async function
  - Type/constant taruh di lib/ terpisah
- TS closure narrowing di forEach callback: pakai state object atau cast as number di return

---

## Session 38 - PRODUCTION READY (2026-10-07)

**Status:** Semua fitur live di production.

| Item | Value |
|------|-------|
| Production URL | https://promanage-next.engineringf.workers.dev |
| Vision | 100 percent |
| Master Data | 508 AHSP + 111 HSD + 10 Kategori + 15 Faktor |
| Security | Multi-tenant isolated |
| Build | Sukses ~2 menit per deploy |

**Session 38 highlights:**
- Manual AHSP Form wired
- Global Master Data (all org share)
- Super Admin Console (3 tab)
- Multi-tenant security fix
- Redesign Login + Onboarding
- Feature showcase interactive

**Docs:** Lihat SESSION_38_SUMMARY.md + HANDOFF.md untuk detail.

---

---

## Session 40A - IPMR Format 1 (WBS Performance) - LIVE

**Tanggal:** 2026-10-08
**Standar:** NDIA / ANSI-EIA-748 / PMBOK 7th Ed.

**Deliverable:**

- lib/ipmr/types.ts + build-wbs-performance.ts
- lib/ipmr/pdf-wbs-performance.ts + xlsx-wbs-performance.ts
- app/(dashboard)/reports/ipmr/ (picker + [projectId] detail)
- components/reports/IpmrExportButtons.tsx

**Fitur:**

- Watermark otomatis: DRAFT / APPROVED / UNVERIFIED_COST_DATA
- PMI/ANSI guards: SPI hidden kalau PV < 5% BAC, CPI hidden kalau AC < 20% EV
- XLSX formula live: =E8-D8 (SV), =IF(D8=0,"--",E8/D8) (SPI) - auditor bisa edit
- Metadata sheet dengan referensi NDIA/ANSI/PBMOK

---

## Session 40B - IPMR Format 2 (OBS) + Format 5 (Executive) - IN PROGRESS

**Tanggal:** 2026-10-08 (ongoing)

**Format 2 - OBS / Functional Report (DONE):**

- lib/ipmr/evm-utils.ts - extract helper (classifySpi/Cpi/Health)
- lib/ipmr/types-obs.ts + build-obs-report.ts
- lib/ipmr/pdf-obs-report.ts + xlsx-obs-report.ts
- components/reports/ObsExportButtons.tsx + IpmrTabs.tsx
- app/(dashboard)/reports/ipmr/[projectId]/obs/page.tsx
- Migration 033_obs_code.sql - kolom obs_code + obs_name di tasks

**Format 5 - Executive Forecasting (server-side DONE, UI pending):**

- lib/ipmr/types-forecast.ts + build-executive-forecast.ts
- EAC variants: BAC/CPI (typical), AC+(BAC-EV) (atypical), AC+(BAC-EV)/(CPI x SPI) (composite)
- TCPI_BAC + TCPI_EAC, proyeksi 6 bulan (SPI/CPI-based)
- getExecutiveForecasting(projectId) di app/actions/evm.ts
- Pending: UI + PDF + XLSX + sidebar link

---

## Global Master Data

| Kategori | Jumlah |
|---|---|
| AHSP | 508 (317 verified + 191 estimated) |
| HSD | 111 kode |
| Kategori SDA | 10 |
| Faktor Referensi | 15 |

Angka di atas adalah single source of truth. Kalau ada dokumen lain
menyebut angka berbeda (125 / 507 / 110), itu snapshot historis.

---

## Dokumentasi Terkait

| File | Fungsi |
|---|---|
| HANDOFF.md | Status terkini + cara mulai chat baru |
| MIGRATION.md | Master plan + milestone |
| MIGRATION_PHASES.md | Checklist Fase 0-8 + Session 40A/40B |
| MIGRATION_LOG.md | Log milestone per sesi |
| SESSION.md | Template sesi baru |
| SESSION_38_SUMMARY.md | Detail Session 38 |
| docs-archive/ | Arsip file corrupted (audit trail) |

---

**Last updated:** 2026-10-08 (Session 40A CLOSE + 40B in progress)
