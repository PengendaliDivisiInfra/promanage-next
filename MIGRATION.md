# ProManage v27 â†’ Next.js + Supabase + Cloudflare Workers

**Migration Master Plan & Progress Tracker**

**Started:** 2026-10-02
**Completed:** 2026-10-03
**Status:** âœ… **COMPLETE** â€” Production Ready

---

## ðŸ“‘ Daftar Isi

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

Migrasi dari **Google Apps Script (monolith `promanage-v27`)** â†’ **Tier 3 Decoupled Architecture** (production-grade, scalable).

**Alasan migrasi:**
- ðŸš€ Performance â€” Edge deployment global, response < 100ms
- ðŸŽ¨ UI/UX modern â€” React 19 + Tailwind v4 (bukan Apps Script HTML)
- ðŸ” Security â€” Row Level Security di database
- ðŸ’° Biaya â€” Rp 0/bulan (Free Tier, scalable sampai ribuan user)
- ðŸŒ Multi-tenant â€” Siap untuk multi-org & multi-project
- ðŸ“¦ Maintainability â€” Type-safe, modular, testable

---

## 2. Target Architecture

### Final Stack (Production)

| Layer | Target | Status |
|-------|--------|:------:|
| **Frontend** | Next.js 16.3.8 + Tailwind v4 + shadcn/ui | âœ… |
| **Deployment** | Cloudflare Workers (via OpenNext) | âœ… |
| **Backend** | Supabase (PostgreSQL + Auth + Realtime) | âœ… |
| **Database** | PostgreSQL (dari Google Sheets) | âœ… |
| **Auth** | Supabase Auth (Google OAuth) | âœ… |
| **Monitoring** | Sentry | âœ… |
| **Billing** | ~~Stripe~~ â†’ **Free Multi-User** | âœ… |
| **Email** | Resend (opsional, tidak dipakai) | âšª |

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

### ðŸ“Š Fase 0â€“7 = 100% DONE âœ…

| Fase | Nama | Mulai | Selesai | Status | Progress |
|:----:|------|:-----:|:-------:|:------:|:--------:|
| 0 | Persiapan + CI/CD | 2026-10-02 | 2026-10-02 | âœ… DONE | 100% |
| 1 | Auth + Layout + Multi-Tenant | 2026-10-02 | 2026-10-03 | âœ… DONE | 100% |
| 2 | Task Management | 2026-10-02 | 2026-10-02 | âœ… DONE | 100% |
| 3 | CPM Scheduler | 2026-10-02 | 2026-10-03 | âœ… DONE | 100% |
| 4 | Gantt Chart | 2026-10-03 | 2026-10-03 | âœ… DONE | 100% |
| 5 | AHSP & Calculator (SE 47/2026) | 2026-10-02 | 2026-10-03 | âœ… DONE | 100% |
| 6 | Reports + Multi-Project + Access Control | 2026-10-02 | 2026-10-03 | âœ… DONE | 100% |
| 7 | Resource Explosion + HSD Override + Density | 2026-10-03 | 2026-10-03 | âœ… DONE | 100% |
| **8** | **Backlog (Multi-User, Enrichment, Fitur Baru)** | 2026-10-03 | â€” | ðŸŸ¡ IN PROGRESS | **69% (9/13)** |

**Legend:** âœ… Done Â· ðŸŸ¡ In Progress/Pending Â· âšª Not Started Â· ðŸ”´ Blocked

### ðŸ† Milestone Tercapai

| Milestone | Tanggal | Bukti |
|---|---|---|
| First deploy Cloudflare Workers | 2026-10-02 | `promanage-next.engineringf.workers.dev` |
| Google OAuth working | 2026-10-02 | Login flow E2E âœ… |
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

### âœ… Fase 0 â€” Persiapan + CI/CD

**Deliverable:** Project Next.js jalan lokal, terhubung Supabase, auto-deploy Cloudflare.

- âœ… Next.js 16.3.8 + TypeScript + Tailwind v4 + shadcn/ui
- âœ… Supabase project (Singapore, 15 tabel, 16 RLS policies)
- âœ… GitHub repo + Cloudflare Workers auto-deploy
- âœ… CI/CD pipeline (GitHub Actions + Cloudflare Git Integration)
- âœ… Sentry monitoring

### âœ… Fase 1 â€” Auth + Layout + Multi-Tenant

**Deliverable:** Login/logout, layout dashboard, deploy production.

- âœ… Google OAuth E2E
- âœ… Sidebar + Topbar responsive
- âœ… 11 placeholder pages
- âœ… Organization + Profile settings
- âœ… Onboarding flow

### âœ… Fase 2 â€” Task Management

**Deliverable:** Task Sheet + CRUD + WBS + Realtime.

- âœ… 51 tasks migrated dari Google Sheets
- âœ… TanStack Table v8
- âœ… CRUD + Import/Export CSV/XLSX/TSV
- âœ… WBS hierarchy + collapse
- âœ… Realtime sync + toast

### âœ… Fase 3 â€” CPM Scheduler

**Deliverable:** Backend CPM dengan 17 unit tests passing.

- âœ… Port dari `scheduler.gs`
- âœ… 7 constraint types
- âœ… Auto-trigger saat task CRUD

### âœ… Fase 4 â€” Gantt Chart

**Deliverable:** Gantt Chart interactive.

- âœ… Custom implementation (React + SVG)
- âœ… 3 zoom levels + today line
- âœ… Dependencies (FS) + arrow markers

### âœ… Fase 5 â€” AHSP & Calculator (SE 47/2026)

**Deliverable:** AHSP system lengkap sesuai SE 47/2026.

- âœ… 507 AHSP (125 dengan komponen)
- âœ… Batch import optimization (785 â†’ 10 query)
- âœ… 110 kode HSD (L/M/E/To)
- âœ… P0 Compliance: guard `is_normative` + badge "Tidak Patuh"
- âœ… Working copy architecture
- âœ… 10 kategori SDA

### âœ… Fase 6 â€” Reports + Multi-Project + Access Control

**Deliverable:** Reports + multi-project + role-based access.

- âœ… S-Curve, EVM, Lookahead
- âœ… Export PDF/Excel
- âœ… Extended project fields (kontrak, owner, logo)
- âœ… Project CRUD UI + Sidebar menu
- âœ… `project_members` + `assertProjectAccess`

### âœ… Fase 7 â€” Resource Explosion + HSD Override + Density

**Deliverable:** Auto-hitung resource + override per project.

- âœ… Resource Explosion Engine (volume Ã— koefisien)
- âœ… Auto-convert satuan (Jamâ†’OH, kgâ†’mÂ³)
- âœ… Project HSD Book UI (3 tab)
- âœ… Density Config UI per project
- âœ… Resource Sheet rollup + export CSV
- âœ… Isolasi antar project verified

### ðŸŸ¡ Fase 8 â€” Backlog (IN PROGRESS â€” 7/13 DONE)

**Deliverable:** Bervariasi â€” quick wins + fitur lanjutan.

**Quick Wins (1â€“2 jam):**
- âœ… 8.d Cache busting (DONE 2026-10-03)
- âœ… 8.e Fix static route (DONE 2026-10-03)
- âœ… 8.b Enrich HSD names dari PUPR (PARTIAL â€” 78.8% coverage)
- âœ… 8.c Import 382 AHSP kosong (DONE 2026-10-04)

**Medium (2â€“6 jam):**
- âœ… 8.a Multi-user invite flow (DONE 2026-10-03)
- âœ… 8.g Print/PDF RAB dengan logo (DONE 2026-10-04)
- 8.f Import RAB dari Excel
- âœ… 8.j UI Audit Log AHSP (DONE 2026-10-04)
- 8.l Master faktor referensi

**Large (6+ jam):**
- 8.h Simulator Head Loss Pompa
- 8.i Kalkulator produktivitas alat
- 8.k Generator AHSP baru

ðŸ“Ž **Detail lengkap:** Lihat `MIGRATION_PHASES.md` â†’ Section "FASE 8 â€” Backlog"

---

## 5. Prinsip Migrasi

Prinsip yang dipegang selama migrasi (untuk reference future projects):

| # | Prinsip | Penerapan |
|---|---|---|
| 1 | **Dual-Run** | GAS tetap production, Next.js staging selama migrasi |
| 2 | **Data First** | Backup Sheets â†’ CSV sebelum migrasi |
| 3 | **Vertical Slices** | Migrasi per fitur, bukan per layer |
| 4 | **Zero Downtime** | User tidak boleh tahu ada migrasi |
| 5 | **Rollback Ready** | Bisa balik ke GAS 3 bulan pertama |

### Lessons Learned

| # | Lesson | Detail |
|---|---|---|
| 1 | **Batch > Sequential** | 785 sequential queries timeout di Cloudflare Workers (30 detik limit). Batch jadi 10 queries, selesai 10 detik. |
| 2 | **Reference + Override** | Jangan duplikasi data (110 HSD Ã— 10 project = 1100 baris). Pakai reference + override per project. |
| 3 | **Master vs Working** | Data master (SE 47/2026) harus immutable. Working copy per project untuk custom. |
| 4 | **Guard di Server** | Client-side UI hide tidak cukup. Butuh server-side guard (`assertProjectAccess`). |
| 5 | **Type Cast Strategy** | Kolom baru Supabase sebelum regenerate types â†’ cast `supabase: any` di server action. |
| 6 | **PowerShell Bracket Trap** | Path `[id]` di `New-Item` dianggap character class. Pakai `[System.IO.Directory]::CreateDirectory()`. |
| 7 | **Upsert by Composite Key** | Re-import AHSP by `(org_id, ahsp_code)` â†’ update, bukan duplicate. Komponen di-delete + re-insert untuk hindari orphan. |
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
| **TOTAL** | â€” | â€” | **Rp 0/bulan** |

### Model Bisnis

- **Free Multi-User Platform** â€” Gratis untuk semua
- **Tanpa Stripe** â€” Tidak ada payment gateway (dihapus dari rencana awal)
- **Siap launch publik** â€” Begitu fitur stabil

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
| **`MIGRATION_PHASES.md`** | Checklist detail per sub-fase (Fase 0â€“8) | Project manager |
| **`MIGRATION.md`** | Master plan (file ini) â€” Objective, principle, milestone | Stakeholder |
| **`MIGRATION_LOG.md`** | Log commit chronological per sesi | Audit & traceability |

**Hierarki dokumentasi:**
MIGRATION.md (file ini)
â†“ (high-level overview, principle, milestone)
MIGRATION_PHASES.md
â†“ (detail checklist per fase)
MIGRATION_LOG.md
â†“ (per-commit traceability)
README.md
(complete documentation, gabungan semua)


---

## 8. Kontak & Resource

### Akses

| Resource | URL |
|---|---|
| ðŸŒ **Production** | https://promanage-next.engineringf.workers.dev |
| ðŸ—„ï¸ **Supabase Dashboard** | https://supabase.com/dashboard/project/zhcfwpkwbwarlzgqcsua |
| â˜ï¸ **Cloudflare Dashboard** | https://dash.cloudflare.com (Workers & Pages â†’ `promanage-next`) |
| ðŸ“¦ **GitHub Repo** | https://github.com/PengendaliDivisiInfra/promanage-next |

### IDs

| Field | Value |
|---|---|
| Supabase Project ID | `zhcfwpkwbwarlzgqcsua` |
| Org ID | `fbeeaae6-59f3-4187-a0be-2f4b5d1af800` |
| User ID | `f9e14c00-d618-4727-af7e-5d20003d1261` |
| Region | `ap-southeast-1` (Singapore) |

### Referensi

- **SE DJBK No. 47/SE/Dk/2026** â€” AHSP SDA (compliance utama)
- **Next.js 16** â€” https://nextjs.org/docs
- **Supabase** â€” https://supabase.com/docs
- **Cloudflare Workers** â€” https://developers.cloudflare.com/workers
- **OpenNext** â€” https://opennext.js.org/cloudflare

---

## ðŸ“Œ Status Akhir

<div align="center">

**Fase 0â€“7 = 100% DONE** âœ…
**Fase 8 = 69% (9/13)** ðŸŸ¡

**Production URL:** https://promanage-next.engineringf.workers.dev
**Biaya:** Rp 0/bulan
**Timeline:** 3 hari (target 4 bulan)

*Last updated: 2026-10-04*

</div>