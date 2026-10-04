# ProManage v27 Ã¢â€ â€™ Next.js + Supabase + Cloudflare Workers

**Migration Master Plan & Progress Tracker**

**Started:** 2026-10-02
**Completed:** 2026-10-03
**Status:** Ã¢Å“â€¦ **COMPLETE** Ã¢â‚¬â€ Production Ready

---

## Ã°Å¸â€œâ€˜ Daftar Isi

1. [Objective](#1-objective)
2. [Target Architecture](#2-target-architecture)
3. [Progress Overview](#3-progress-overview)
4. [Roadmap Detail](#4-roadmap-detail)
5. [Prinsip Migrasi](#5-prinsip-migrasi)
6. [Model Bisnis & Biaya](#6-model-bisnis--biaya)
7. [File Terkait](#7-file-terkait)
8. [Kontak & Resource](#8-kontak--resource)

---

## 1. Objective

Migrasi dari **Google Apps Script (monolith `promanage-v27`)** Ã¢â€ â€™ **Tier 3 Decoupled Architecture** (production-grade, scalable).

**Alasan migrasi:**
- Ã°Å¸Å¡â‚¬ Performance Ã¢â‚¬â€ Edge deployment global, response < 100ms
- Ã°Å¸Å½Â¨ UI/UX modern Ã¢â‚¬â€ React 19 + Tailwind v4 (bukan Apps Script HTML)
- Ã°Å¸â€Â Security Ã¢â‚¬â€ Row Level Security di database
- Ã°Å¸â€™Â° Biaya Ã¢â‚¬â€ Rp 0/bulan (Free Tier, scalable sampai ribuan user)
- Ã°Å¸Å’Â Multi-tenant Ã¢â‚¬â€ Siap untuk multi-org & multi-project
- Ã°Å¸â€œÂ¦ Maintainability Ã¢â‚¬â€ Type-safe, modular, testable

---

## 2. Target Architecture

### Final Stack (Production)

| Layer | Target | Status |
|-------|--------|:------:|
| **Frontend** | Next.js 16.3.8 + Tailwind v4 + shadcn/ui | Ã¢Å“â€¦ |
| **Deployment** | Cloudflare Workers (via OpenNext) | Ã¢Å“â€¦ |
| **Backend** | Supabase (PostgreSQL + Auth + Realtime) | Ã¢Å“â€¦ |
| **Database** | PostgreSQL (dari Google Sheets) | Ã¢Å“â€¦ |
| **Auth** | Supabase Auth (Google OAuth) | Ã¢Å“â€¦ |
| **Monitoring** | Sentry | Ã¢Å“â€¦ |
| **Billing** | ~~Stripe~~ Ã¢â€ â€™ **Free Multi-User** | Ã¢Å“â€¦ |
| **Email** | Resend (opsional, tidak dipakai) | Ã¢Å¡Âª |

### Perubahan dari Rencana Awal

| Aspek | Rencana Awal | Realisasi |
|---|---|---|
| **Hosting** | Cloudflare Pages | **Cloudflare Workers** (via OpenNext) |
| **Billing** | Stripe subscription | **Free Multi-User** (tanpa payment) |
| **Monitoring** | Sentry + PostHog | **Sentry saja** (PostHog tidak dipakai) |
| **Email** | Resend transaksional | Tidak dipakai (OAuth cukup) |
| **Timeline** | 4 bulan | **3 hari** (aktual) |

---

## 3. Progress Overview

### Ã°Å¸â€œÅ  Fase 0Ã¢â‚¬â€œ7 = 100% DONE Ã¢Å“â€¦

| Fase | Nama | Mulai | Selesai | Status | Progress |
|:----:|------|:-----:|:-------:|:------:|:--------:|
| 0 | Persiapan + CI/CD | 2026-10-02 | 2026-10-02 | Ã¢Å“â€¦ DONE | 100% |
| 1 | Auth + Layout + Multi-Tenant | 2026-10-02 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| 2 | Task Management | 2026-10-02 | 2026-10-02 | Ã¢Å“â€¦ DONE | 100% |
| 3 | CPM Scheduler | 2026-10-02 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| 4 | Gantt Chart | 2026-10-03 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| 5 | AHSP & Calculator (SE 47/2026) | 2026-10-02 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| 6 | Reports + Multi-Project + Access Control | 2026-10-02 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| 7 | Resource Explosion + HSD Override + Density | 2026-10-03 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| **8** | **Backlog (Multi-User, Enrichment, Fitur Baru)** | 2026-10-03 | Ã¢â‚¬â€ | Ã°Å¸Å¸Â¡ IN PROGRESS | **69% (9/13)** |

**Legend:** Ã¢Å“â€¦ Done Ã‚Â· Ã°Å¸Å¸Â¡ In Progress/Pending Ã‚Â· Ã¢Å¡Âª Not Started Ã‚Â· Ã°Å¸â€Â´ Blocked

### Ã°Å¸Ââ€  Milestone Tercapai

| Milestone | Tanggal | Bukti |
|---|---|---|
| First deploy Cloudflare Workers | 2026-10-02 | `promanage-next.engineringf.workers.dev` |
| Google OAuth working | 2026-10-02 | Login flow E2E Ã¢Å“â€¦ |
| 51 tasks migrated dari Sheets | 2026-10-02 | Supabase `tasks` table |
| CPM Scheduler 17 unit tests | 2026-10-03 | Vitest passing |
| 125 AHSP + 660 komponen imported | 2026-10-03 | Batch import 10 detik |
| Working copy architecture | 2026-10-03 | `parent_ahsp_id` + guards |
| Resource Explosion verified | 2026-10-03 | L.01 = 1,332.38 OH |
| Multi-project isolation | 2026-10-03 | `assertProjectAccess` |
| HSD Book + Density UI | 2026-10-03 | `/settings/projects/[id]/hsd` + `/units` |
| AHSP v6 import (508 AHSP) | 2026-10-04 | 317 verified + 191 estimated |
| Multi-user invite + RBAC | 2026-10-03 | Owner/Admin/Member hierarchy |
| **PDF RAB dengan logo perusahaan** | **2026-10-04** | **`/reports/rab/[projectId]`** |
| **UI Cleanup: AHSP rename + Topbar per-user** | **2026-10-04** | **Commit 1c9c80b + 87e1e63** |
| **Audit Log AHSP + auto-logging 8 actions** | **2026-10-04** | **`/settings/audit/ahsp` + Commit f3b69a1 + 3f5ff37** |
| **Working Copy manual input (8.n)** | **2026-10-04** | **`/calculator` tab Working + Commit d561938 + 66f76e0** |

---

## 4. Roadmap Detail

### Ã¢Å“â€¦ Fase 0 Ã¢â‚¬â€ Persiapan + CI/CD

**Deliverable:** Project Next.js jalan lokal, terhubung Supabase, auto-deploy Cloudflare.

- Ã¢Å“â€¦ Next.js 16.3.8 + TypeScript + Tailwind v4 + shadcn/ui
- Ã¢Å“â€¦ Supabase project (Singapore, 15 tabel, 16 RLS policies)
- Ã¢Å“â€¦ GitHub repo + Cloudflare Workers auto-deploy
- Ã¢Å“â€¦ CI/CD pipeline (GitHub Actions + Cloudflare Git Integration)
- Ã¢Å“â€¦ Sentry monitoring

### Ã¢Å“â€¦ Fase 1 Ã¢â‚¬â€ Auth + Layout + Multi-Tenant

**Deliverable:** Login/logout, layout dashboard, deploy production.

- Ã¢Å“â€¦ Google OAuth E2E
- Ã¢Å“â€¦ Sidebar + Topbar responsive
- Ã¢Å“â€¦ 11 placeholder pages
- Ã¢Å“â€¦ Organization + Profile settings
- Ã¢Å“â€¦ Onboarding flow

### Ã¢Å“â€¦ Fase 2 Ã¢â‚¬â€ Task Management

**Deliverable:** Task Sheet + CRUD + WBS + Realtime.

- Ã¢Å“â€¦ 51 tasks migrated dari Google Sheets
- Ã¢Å“â€¦ TanStack Table v8
- Ã¢Å“â€¦ CRUD + Import/Export CSV/XLSX/TSV
- Ã¢Å“â€¦ WBS hierarchy + collapse
- Ã¢Å“â€¦ Realtime sync + toast

### Ã¢Å“â€¦ Fase 3 Ã¢â‚¬â€ CPM Scheduler

**Deliverable:** Backend CPM dengan 17 unit tests passing.

- Ã¢Å“â€¦ Port dari `scheduler.gs`
- Ã¢Å“â€¦ 7 constraint types
- Ã¢Å“â€¦ Auto-trigger saat task CRUD

### Ã¢Å“â€¦ Fase 4 Ã¢â‚¬â€ Gantt Chart

**Deliverable:** Gantt Chart interactive.

- Ã¢Å“â€¦ Custom implementation (React + SVG)
- Ã¢Å“â€¦ 3 zoom levels + today line
- Ã¢Å“â€¦ Dependencies (FS) + arrow markers

### Ã¢Å“â€¦ Fase 5 Ã¢â‚¬â€ AHSP & Calculator (SE 47/2026)

**Deliverable:** AHSP system lengkap sesuai SE 47/2026.

- Ã¢Å“â€¦ 507 AHSP (125 dengan komponen)
- Ã¢Å“â€¦ Batch import optimization (785 Ã¢â€ â€™ 10 query)
- Ã¢Å“â€¦ 110 kode HSD (L/M/E/To)
- Ã¢Å“â€¦ P0 Compliance: guard `is_normative` + badge "Tidak Patuh"
- Ã¢Å“â€¦ Working copy architecture
- Ã¢Å“â€¦ 10 kategori SDA

### Ã¢Å“â€¦ Fase 6 Ã¢â‚¬â€ Reports + Multi-Project + Access Control

**Deliverable:** Reports + multi-project + role-based access.

- Ã¢Å“â€¦ S-Curve, EVM, Lookahead
- Ã¢Å“â€¦ Export PDF/Excel
- Ã¢Å“â€¦ Extended project fields (kontrak, owner, logo)
- Ã¢Å“â€¦ Project CRUD UI + Sidebar menu
- Ã¢Å“â€¦ `project_members` + `assertProjectAccess`

### Ã¢Å“â€¦ Fase 7 Ã¢â‚¬â€ Resource Explosion + HSD Override + Density

**Deliverable:** Auto-hitung resource + override per project.

- Ã¢Å“â€¦ Resource Explosion Engine (volume Ãƒâ€” koefisien)
- Ã¢Å“â€¦ Auto-convert satuan (JamÃ¢â€ â€™OH, kgÃ¢â€ â€™mÃ‚Â³)
- Ã¢Å“â€¦ Project HSD Book UI (3 tab)
- Ã¢Å“â€¦ Density Config UI per project
- Ã¢Å“â€¦ Resource Sheet rollup + export CSV
- Ã¢Å“â€¦ Isolasi antar project verified

### Ã°Å¸Å¸Â¡ Fase 8 Ã¢â‚¬â€ Backlog (IN PROGRESS Ã¢â‚¬â€ 7/13 DONE)

**Deliverable:** Bervariasi Ã¢â‚¬â€ quick wins + fitur lanjutan.

**Quick Wins (1Ã¢â‚¬â€œ2 jam):**
- Ã¢Å“â€¦ 8.d Cache busting (DONE 2026-10-03)
- Ã¢Å“â€¦ 8.e Fix static route (DONE 2026-10-03)
- Ã¢Å“â€¦ 8.b Enrich HSD names dari PUPR (PARTIAL Ã¢â‚¬â€ 78.8% coverage)
- Ã¢Å“â€¦ 8.c Import 382 AHSP kosong (DONE 2026-10-04)

**Medium (2Ã¢â‚¬â€œ6 jam):**
- Ã¢Å“â€¦ 8.a Multi-user invite flow (DONE 2026-10-03)
- Ã¢Å“â€¦ 8.g Print/PDF RAB dengan logo (DONE 2026-10-04)
- 8.f Import RAB dari Excel
- Ã¢Å“â€¦ 8.j UI Audit Log AHSP (DONE 2026-10-04)
- 8.l Master faktor referensi

**Large (6+ jam):**
- 8.h Simulator Head Loss Pompa
- 8.i Kalkulator produktivitas alat
- 8.k Generator AHSP baru

Ã°Å¸â€œÅ½ **Detail lengkap:** Lihat `MIGRATION_PHASES.md` Ã¢â€ â€™ Section "FASE 8 Ã¢â‚¬â€ Backlog"

---

## 5. Prinsip Migrasi

Prinsip yang dipegang selama migrasi (untuk reference future projects):

| # | Prinsip | Penerapan |
|---|---|---|
| 1 | **Dual-Run** | GAS tetap production, Next.js staging selama migrasi |
| 2 | **Data First** | Backup Sheets Ã¢â€ â€™ CSV sebelum migrasi |
| 3 | **Vertical Slices** | Migrasi per fitur, bukan per layer |
| 4 | **Zero Downtime** | User tidak boleh tahu ada migrasi |
| 5 | **Rollback Ready** | Bisa balik ke GAS 3 bulan pertama |

### Lessons Learned

| # | Lesson | Detail |
|---|---|---|
| 1 | **Batch > Sequential** | 785 sequential queries timeout di Cloudflare Workers (30 detik limit). Batch jadi 10 queries, selesai 10 detik. |
| 2 | **Reference + Override** | Jangan duplikasi data (110 HSD Ãƒâ€” 10 project = 1100 baris). Pakai reference + override per project. |
| 3 | **Master vs Working** | Data master (SE 47/2026) harus immutable. Working copy per project untuk custom. |
| 4 | **Guard di Server** | Client-side UI hide tidak cukup. Butuh server-side guard (`assertProjectAccess`). |
| 5 | **Type Cast Strategy** | Kolom baru Supabase sebelum regenerate types Ã¢â€ â€™ cast `supabase: any` di server action. |
| 6 | **PowerShell Bracket Trap** | Path `[id]` di `New-Item` dianggap character class. Pakai `[System.IO.Directory]::CreateDirectory()`. |
| 7 | **Upsert by Composite Key** | Re-import AHSP by `(org_id, ahsp_code)` Ã¢â€ â€™ update, bukan duplicate. Komponen di-delete + re-insert untuk hindari orphan. |
| 8 | **PowerShell Paren Trap** | Path `(dashboard)` di `git add` dianggap command grouping. Pakai single quote `'app/(dashboard)/...'`. |

---

## 6. Model Bisnis & Biaya

### Biaya Operasional (Free Tier)

| Layanan | Tier | Limit | Biaya |
|---|---|---|---|
| **Cloudflare Workers** | Free | 100k req/hari | Rp 0 |
| **Supabase** | Free | 500 MB DB, 2 GB bandwidth | Rp 0 |
| **GitHub** | Free | Unlimited private repos | Rp 0 |
| **Sentry** | Free | 5k errors/bulan | Rp 0 |
| **TOTAL** | Ã¢â‚¬â€ | Ã¢â‚¬â€ | **Rp 0/bulan** |

### Model Bisnis

- **Free Multi-User Platform** Ã¢â‚¬â€ Gratis untuk semua
- **Tanpa Stripe** Ã¢â‚¬â€ Tidak ada payment gateway (dihapus dari rencana awal)
- **Siap launch publik** Ã¢â‚¬â€ Begitu fitur stabil

### Kapasitas

Dengan Free Tier, aplikasi bisa handle:
- **1000+ user** aktif
- **50+ project** per organisasi
- **5000+ task** per project
- **Database 500 MB** (cukup untuk ~50k rows)

---

## 7. File Terkait

| File | Fungsi | Untuk Siapa |
|---|---|---|
| **`README.md`** | Onboarding + semua dokumentasi (consolidated) | Developer baru & Bapak |
| **`MIGRATION_PHASES.md`** | Checklist detail per sub-fase (Fase 0Ã¢â‚¬â€œ8) | Project manager |
| **`MIGRATION.md`** | Master plan (file ini) Ã¢â‚¬â€ Objective, principle, milestone | Stakeholder |
| **`MIGRATION_LOG.md`** | Log commit chronological per sesi | Audit & traceability |

**Hierarki dokumentasi:**
MIGRATION.md (file ini)
Ã¢â€ â€œ (high-level overview, principle, milestone)
MIGRATION_PHASES.md
Ã¢â€ â€œ (detail checklist per fase)
MIGRATION_LOG.md
Ã¢â€ â€œ (per-commit traceability)
README.md
(complete documentation, gabungan semua)


---

## 8. Kontak & Resource

### Akses

| Resource | URL |
|---|---|
| Ã°Å¸Å’Â **Production** | https://promanage-next.engineringf.workers.dev |
| Ã°Å¸â€”â€žÃ¯Â¸Â **Supabase Dashboard** | https://supabase.com/dashboard/project/zhcfwpkwbwarlzgqcsua |
| Ã¢ËœÂÃ¯Â¸Â **Cloudflare Dashboard** | https://dash.cloudflare.com (Workers & Pages Ã¢â€ â€™ `promanage-next`) |
| Ã°Å¸â€œÂ¦ **GitHub Repo** | https://github.com/PengendaliDivisiInfra/promanage-next |

### IDs

| Field | Value |
|---|---|
| Supabase Project ID | `zhcfwpkwbwarlzgqcsua` |
| Org ID | `fbeeaae6-59f3-4187-a0be-2f4b5d1af800` |
| User ID | `f9e14c00-d618-4727-af7e-5d20003d1261` |
| Region | `ap-southeast-1` (Singapore) |

### Referensi

- **SE DJBK No. 47/SE/Dk/2026** Ã¢â‚¬â€ AHSP SDA (compliance utama)
- **Next.js 16** Ã¢â‚¬â€ https://nextjs.org/docs
- **Supabase** Ã¢â‚¬â€ https://supabase.com/docs
- **Cloudflare Workers** Ã¢â‚¬â€ https://developers.cloudflare.com/workers
- **OpenNext** Ã¢â‚¬â€ https://opennext.js.org/cloudflare

---

## Ã°Å¸â€œÅ’ Status Akhir

<div align="center">

**Fase 0Ã¢â‚¬â€œ7 = 100% DONE** Ã¢Å“â€¦
**Fase 8 = 69% (9/13)** Ã°Å¸Å¸Â¡

**Production URL:** https://promanage-next.engineringf.workers.dev
**Biaya:** Rp 0/bulan
**Timeline:** 3 hari (target 4 bulan)

*Last updated: 2026-10-04*

</div>
