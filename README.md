<div align="center">

# 🏗️ ProManage

**Manajemen Proyek Konstruksi Bidang Sumber Daya Air**

Aplikasi web multi-user & multi-project untuk perencanaan, penjadwalan, dan estimasi biaya proyek konstruksi SDA sesuai **SE DJBK No. 47/SE/Dk/2026** (Kementerian PUPR).

**🌐 Production:** https://promanage-next.engineringf.workers.dev

**📅 Last updated:** 2026-10-03 · **💰 Biaya:** Rp 0/bulan (Free Tier)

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
| 🧮 **AHSP Calculator** | 507 AHSP sesuai SE 47/2026 + 660 komponen | ✅ |
| 💰 **HSD Management** | 110 kode HSD (Upah / Bahan / Alat) | ✅ |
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

Gunakan pola ini untuk edit file (UTF-8 no BOM):

```powershell
$content = @'
... isi file ...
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
