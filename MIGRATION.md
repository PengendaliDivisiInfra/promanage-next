# ProManage v27 - Next.js + Supabase + Cloudflare Workers

**Migration Master Plan & Progress Tracker**

**Started:** 2026-10-02
**Completed:** 2026-10-03 (Fase 0-7), 2026-10-05 (Fase 8)
**Last updated:** 2026-10-09 (Session 40I CLOSE - Backup)**
**Status:** COMPLETE - Production Ready

---

## Daftar Isi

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

Migrasi dari **Google Apps Script (monolith `promanage-v27`)** ke **Tier 3 Decoupled Architecture** (production-grade, scalable).

**Alasan migrasi:**
- Performance - Edge deployment global, response < 100ms
- UI/UX modern - React 19 + Tailwind v4 (bukan Apps Script HTML)
- Security - Row Level Security di database
- Biaya - Rp 0/bulan (Free Tier, scalable sampai ribuan user)
- Multi-tenant - Siap untuk multi-org & multi-project
- Maintainability - Type-safe, modular, testable

---

## 2. Target Architecture

### Final Stack (Production)

| Layer | Target | Status |
|-------|--------|:------:|
| **Frontend** | Next.js 16.3.8 + Tailwind v4 + shadcn/ui | DONE |
| **Deployment** | Cloudflare Workers (via OpenNext) | DONE |
| **Backend** | Supabase (PostgreSQL + Auth + Realtime) | DONE |
| **Database** | PostgreSQL (dari Google Sheets) | DONE |
| **Auth** | Supabase Auth (Google OAuth) | DONE |
| **Monitoring** | Sentry | DONE |
| **Billing** | Free Multi-User (bukan Stripe) | DONE |
| **Email** | Resend (opsional, tidak dipakai) | N/A |

### Perubahan dari Rencana Awal

| Aspek | Rencana Awal | Realisasi |
|---|---|---|
| **Hosting** | Cloudflare Pages | Cloudflare Workers (via OpenNext) |
| **Billing** | Stripe subscription | Free Multi-User (tanpa payment) |
| **Monitoring** | Sentry + PostHog | Sentry saja (PostHog tidak dipakai) |
| **Email** | Resend transaksional | Tidak dipakai (OAuth cukup) |
| **Timeline** | 4 bulan | 3 hari (aktual untuk Fase 0-7) |

---

## 3. Progress Overview

### Fase 0-8 = 100% DONE

| Fase | Nama | Mulai | Selesai | Status | Progress |
|:----:|------|:-----:|:-------:|:------:|:--------:|
| 0 | Persiapan + CI/CD | 2026-10-02 | 2026-10-02 | DONE | 100% |
| 1 | Auth + Layout + Multi-Tenant | 2026-10-02 | 2026-10-03 | DONE | 100% |
| 2 | Task Management | 2026-10-02 | 2026-10-02 | DONE | 100% |
| 3 | CPM Scheduler | 2026-10-02 | 2026-10-03 | DONE | 100% |
| 4 | Gantt Chart | 2026-10-03 | 2026-10-03 | DONE | 100% |
| 5 | AHSP & Calculator (SE 47/2026) | 2026-10-02 | 2026-10-03 | DONE | 100% |
| 6 | Reports + Multi-Project + Access Control | 2026-10-02 | 2026-10-03 | DONE | 100% |
| 7 | Resource Explosion + HSD Override + Density | 2026-10-03 | 2026-10-03 | DONE | 100% |
| **8** | **Backlog (Multi-User, Enrichment, Fitur Baru)** | 2026-10-03 | 2026-10-05 | DONE | **100% (13/13)** |

**Legend:** DONE / WIP / NOT-STARTED / BLOCKED

### Milestone Tercapai

| Milestone | Tanggal | Bukti |
|---|---|---|
| First deploy Cloudflare Workers | 2026-10-02 | promanage-next.engineringf.workers.dev |
| Google OAuth working | 2026-10-02 | Login flow E2E OK |
| 51 tasks migrated dari Sheets | 2026-10-02 | Supabase tasks table |
| CPM Scheduler 17 unit tests | 2026-10-03 | Vitest passing |
| 508 AHSP + komponen imported | 2026-10-04 | Batch import (317 verified + 191 estimated) |
| Working copy architecture | 2026-10-03 | parent_ahsp_id + guards |
| Resource Explosion verified | 2026-10-03 | L.01 = 1,332.38 OH |
| Multi-project isolation | 2026-10-03 | assertProjectAccess |
| HSD Book + Density UI | 2026-10-03 | /settings/projects/[id]/hsd + /units |
| AHSP v6 import (508 AHSP) | 2026-10-04 | 317 verified + 191 estimated |
| Multi-user invite + RBAC | 2026-10-03 | Owner/Admin/Member hierarchy |
| PDF RAB dengan logo perusahaan | 2026-10-04 | /reports/rab/[projectId] |
| UI Cleanup: AHSP rename + Topbar per-user | 2026-10-04 | Commit 1c9c80b + 87e1e63 |
| Audit Log AHSP + auto-logging 8 actions | 2026-10-04 | /settings/audit/ahsp + Commit f3b69a1 + 3f5ff37 |
| Working Copy manual input (8.n) | 2026-10-04 | /calculator tab Working + Commit d561938 + 66f76e0 |
| HSD Alat Otomatis (8.m) | 2026-10-05 | Commit 848e803 + 10 unit tests |
| Kalkulator Produktivitas Alat (8.i) | 2026-10-05 | Commit 7432a69 + 21127e8 + 15 unit tests |
| Simulator Head Loss Pompa (8.h) | 2026-10-05 | Commit cc4e3e3 + 2616816 + 10 unit tests |
| IPMR Format 1 (WBS Performance) | 2026-10-08 | Commit 40A.1-40A.5 + PDF/XLSX live |

---

## 4. Roadmap Detail

### DONE - Fase 0 - Persiapan + CI/CD

**Deliverable:** Project Next.js jalan lokal, terhubung Supabase, auto-deploy Cloudflare.

- Next.js 16.3.8 + TypeScript + Tailwind v4 + shadcn/ui
- Supabase project (Singapore, 15 tabel, 16 RLS policies)
- GitHub repo + Cloudflare Workers auto-deploy
- CI/CD pipeline (GitHub Actions + Cloudflare Git Integration)
- Sentry monitoring

### DONE - Fase 1 - Auth + Layout + Multi-Tenant

**Deliverable:** Login/logout, layout dashboard, deploy production.

- Google OAuth E2E
- Sidebar + Topbar responsive
- 11 placeholder pages
- Organization + Profile settings
- Onboarding flow

### DONE - Fase 2 - Task Management

**Deliverable:** Task Sheet + CRUD + WBS + Realtime.

- 51 tasks migrated dari Google Sheets
- TanStack Table v8
- CRUD + Import/Export CSV/XLSX/TSV
- WBS hierarchy + collapse
- Realtime sync + toast

### DONE - Fase 3 - CPM Scheduler

**Deliverable:** Backend CPM dengan 17 unit tests passing.

- Port dari scheduler.gs
- 7 constraint types
- Auto-trigger saat task CRUD

### DONE - Fase 4 - Gantt Chart

**Deliverable:** Gantt Chart interactive.

- Custom implementation (React + SVG)
- 3 zoom levels + today line
- Dependencies (FS) + arrow markers

### DONE - Fase 5 - AHSP & Calculator (SE 47/2026)

**Deliverable:** AHSP system lengkap sesuai SE 47/2026.

- 508 AHSP (317 verified + 191 estimated)
- Batch import optimization (785 -> 10 query)
- 111 kode HSD (L/M/E/To)
- P0 Compliance: guard is_normative + badge "Tidak Patuh"
- Working copy architecture
- 10 kategori SDA

### DONE - Fase 6 - Reports + Multi-Project + Access Control

**Deliverable:** Reports + multi-project + role-based access.

- S-Curve, EVM, Lookahead
- Export PDF/Excel
- Extended project fields (kontrak, owner, logo)
- Project CRUD UI + Sidebar menu
- project_members + assertProjectAccess

### DONE - Fase 7 - Resource Explosion + HSD Override + Density

**Deliverable:** Auto-hitung resource + override per project.

- Resource Explosion Engine (volume x koefisien)
- Auto-convert satuan (Jam->OH, kg->m3)
- Project HSD Book UI (3 tab)
- Density Config UI per project
- Resource Sheet rollup + export CSV
- Isolasi antar project verified

### DONE - Fase 8 - Backlog (13/13 DONE)

**Deliverable:** Bervariasi - quick wins + fitur lanjutan.

**Quick Wins (1-2 jam):**
- [DONE] 8.d Cache busting (2026-10-03)
- [DONE] 8.e Fix static route (2026-10-03)
- [DONE] 8.b Enrich HSD names dari PUPR (PARTIAL - 78.8% coverage)
- [DONE] 8.c Import 382 AHSP kosong (2026-10-04)

**Medium (2-6 jam):**
- [DONE] 8.a Multi-user invite flow (2026-10-03)
- [DONE] 8.g Print/PDF RAB dengan logo (2026-10-04)
- [DONE] 8.f Import RAB dari Excel
- [DONE] 8.j UI Audit Log AHSP (2026-10-04)
- [DONE] 8.l Master faktor referensi

**Large (6+ jam):**
- [DONE] 8.h Simulator Head Loss Pompa
- [DONE] 8.i Kalkulator produktivitas alat
- [DONE] 8.k Generator AHSP baru
- [DONE] 8.m HSD Alat Otomatis

Detail lengkap: Lihat MIGRATION_PHASES.md - Section "FASE 8 - Backlog"

### DONE - Session 40A - IPMR Format 1 (WBS Performance)

**Deliverable:** Report generator IPMR Format 1 lengkap (PDF + XLSX).

- lib/ipmr/types.ts, build-wbs-performance.ts
- lib/ipmr/pdf-wbs-performance.ts, xlsx-wbs-performance.ts
- app/(dashboard)/reports/ipmr/ (picker + [projectId] detail)
- components/reports/IpmrExportButtons.tsx
- Watermark otomatis: DRAFT / APPROVED / UNVERIFIED_COST_DATA
- PMI/ANSI guards (SPI hidden kalau PV < 5% BAC, CPI hidden kalau AC < 20% EV)
- XLSX formula live untuk auditor
- Compliant: NDIA / ANSI-EIA-748 / PMBOK 7th Ed.

### DONE - Session 40B - IPMR Format 2 (OBS) + Format 5 (Executive)

**Format 2 + Format 5 DONE (PDF + XLSX + UI live).**

- Migration 033: obs_code + obs_name di tasks
- lib/ipmr/evm-utils.ts (extract helpers)
- lib/ipmr/types-obs.ts + build-obs-report.ts + pdf + xlsx
- lib/ipmr/types-forecast.ts + build-executive-forecast.ts
- app/actions/evm.ts -> getExecutiveForecasting()
- components/reports/ObsExportButtons.tsx + IpmrTabs.tsx
- app/(dashboard)/reports/ipmr/[projectId]/layout.tsx + obs/page.tsx

---

## 5. Prinsip Migrasi

Prinsip yang dipegang selama migrasi (untuk reference future projects):

| # | Prinsip | Penerapan |
|---|---|---|
| 1 | **Dual-Run** | GAS tetap production, Next.js staging selama migrasi |
| 2 | **Data First** | Backup Sheets -> CSV sebelum migrasi |
| 3 | **Vertical Slices** | Migrasi per fitur, bukan per layer |
| 4 | **Zero Downtime** | User tidak boleh tahu ada migrasi |
| 5 | **Rollback Ready** | Bisa balik ke GAS 3 bulan pertama |

### Lessons Learned

| # | Lesson | Detail |
|---|---|---|
| 1 | **Batch > Sequential** | 785 sequential queries timeout di Cloudflare Workers (30 detik limit). Batch jadi 10 queries, selesai 10 detik. |
| 2 | **Reference + Override** | Jangan duplikasi data (111 HSD x 10 project = 1110 baris). Pakai reference + override per project. |
| 3 | **Master vs Working** | Data master (SE 47/2026) harus immutable. Working copy per project untuk custom. |
| 4 | **Guard di Server** | Client-side UI hide tidak cukup. Butuh server-side guard (assertProjectAccess). |
| 5 | **Type Cast Strategy** | Kolom baru Supabase sebelum regenerate types -> cast supabase: any di server action. |
| 6 | **PowerShell Bracket Trap** | Path [id] di New-Item dianggap character class. Pakai [System.IO.Directory]::CreateDirectory(). |
| 7 | **Upsert by Composite Key** | Re-import AHSP by (org_id, ahsp_code) -> update, bukan duplicate. Komponen di-delete + re-insert untuk hindari orphan. |
| 8 | **PowerShell Paren Trap** | Path (dashboard) di git add dianggap command grouping. Pakai single quote 'app/(dashboard)/...'. |
| 9 | **PowerShell CWD Trap** | [System.IO.File]::WriteAllText pakai .NET CWD (bukan PowerShell CWD). Selalu JOIN-PATH dengan $ROOT absolute. |

---

## 6. Model Bisnis & Biaya

### Biaya Operasional (Free Tier)

| Layanan | Tier | Limit | Biaya |
|---|---|---|---|
| **Cloudflare Workers** | Free | 100k req/hari | Rp 0 |
| **Supabase** | Free | 500 MB DB, 2 GB bandwidth | Rp 0 |
| **GitHub** | Free | Unlimited private repos | Rp 0 |
| **Sentry** | Free | 5k errors/bulan | Rp 0 |
| **TOTAL** | -- | -- | **Rp 0/bulan** |

### Model Bisnis

- **Free Multi-User Platform** - Gratis untuk semua
- **Tanpa Stripe** - Tidak ada payment gateway (dihapus dari rencana awal)
- **Siap launch publik** - Begitu fitur stabil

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
| **README.md** | Onboarding + semua dokumentasi (consolidated) | Developer baru & stakeholder |
| **MIGRATION_PHASES.md** | Checklist detail per sub-fase (Fase 0-8) | Project manager |
| **MIGRATION.md** | Master plan (file ini) - Objective, principle, milestone | Stakeholder |
| **MIGRATION_LOG.md** | Log commit chronological per sesi | Audit & traceability |
| **HANDOFF.md** | Status terkini + cara mulai chat baru | Developer / AI assistant |

**Hierarki dokumentasi:**
- MIGRATION.md (high-level overview, principle, milestone)
- MIGRATION_PHASES.md (detail checklist per fase)
- MIGRATION_LOG.md (per-commit traceability)
- HANDOFF.md (status terkini + cara mulai chat baru)
- README.md (complete documentation, gabungan semua)

---

## 8. Kontak & Resource

### Akses

| Resource | URL |
|---|---|
| **Production** | https://promanage-next.engineringf.workers.dev |
| **Supabase Dashboard** | https://supabase.com/dashboard/project/zhcfwpkwbwarlzgqcsua |
| **Cloudflare Dashboard** | https://dash.cloudflare.com (Workers & Pages -> promanage-next) |
| **GitHub Repo** | https://github.com/PengendaliDivisiInfra/promanage-next |

### IDs

| Field | Value |
|---|---|
| Supabase Project ID | zhcfpwkwbwarlzgqcsua |
| Org ID | fbeeaae6-59f3-4187-a0be-2f4b5d1af800 |
| User ID | f9e14c00-d618-4727-af7e-5d20003d1261 |
| Region | ap-southeast-1 (Singapore) |

### Referensi

- **SE DJBK No. 47/SE/Dk/2026** - AHSP SDA (compliance utama)
- **Next.js 16** - https://nextjs.org/docs
- **Supabase** - https://supabase.com/docs
- **Cloudflare Workers** - https://developers.cloudflare.com/workers
- **OpenNext** - https://opennext.js.org/cloudflare

---

## Status Akhir

**Fase 0-7 = 100% DONE**
**Fase 8 = 100% (13/13) DONE**
**IPMR Format 1 = LIVE (Session 40A)**
**IPMR Format 2 = LIVE (Session 40B)**
**IPMR Format 5 = LIVE (Session 40B)**

**Production URL:** https://promanage-next.engineringf.workers.dev
**Biaya:** Rp 0/bulan
**Timeline:** 3 hari (Fase 0-7), target 4 bulan

*Last updated: 2026-10-09 (Session 40I CLOSE)*

---

## Global Master Data (konsisten di seluruh dokumen)

| Kategori | Jumlah |
|---|---|
| AHSP | **508** (317 verified + 191 estimated) |
| HSD | **111** kode |
| Kategori SDA | **10** |
| Faktor Referensi | **15** |

Catatan: angka di atas adalah sumber tunggal kebenaran (single source of truth).
Kalau ada dokumen yang menyebut angka lain (125 / 507 / 110), itu adalah snapshot historis
dan sudah tidak berlaku.

---

## Session 12 Update (2026-10-05) - Fase 8 COMPLETE

### 3 Task Engineering Ditambahkan

| # | Task | Formula | Output |
|---|---|---|---|
| **8.m** | HSD Alat Otomatis | Tabel II.1 Pasal 9 | HSD per jam per alat |
| **8.i** | Kalkulator Produktivitas Alat | 9 rumus PUPR (Fa, Fb, Fd, D) | Q (m3/jam, m2/jam, ton/jam) |
| **8.h** | Simulator Head Loss Pompa | Darcy-Weisbach + Swamee-Jain | H_total + Operating Point |

### Migration Baru (013-017)

| # | Nama | Isi |
|---|---|---|
| 013a | hsd_alat_detail extend | 18 kolom baru untuk formula Tabel II.1 |
| 013b | project_hsd_alat_overrides | Tabel override + RLS |
| 014 | master_alat_produktivitas | 15 alat seed (Excavator, DT, WL, Bulldozer, Roller, Grader, Crane, Mixer, Pump) |
| 015 | master_faktor_alat | 24 faktor (Fa, Fb, Fd, D) |
| 016 | Extend kolom alat | 10 kolom baru (blade, roller, grader, pump) |
| 017 | pompa_simulasi | Tabel simulasi + JSONB config |

### File Baru (23+)

**HSD Alat (8.m):**
- lib/ahsp/hsd-alat.ts, hsd-alat-types.ts
- app/actions/hsd-alat.ts
- components/settings/HsdAlatCalculator.tsx, HsdAlatOverrideDialog.tsx
- tests/hsd-alat.test.ts (10 test)

**Kalkulator Produktivitas (8.i):**
- lib/alat/produktivitas.ts, types.ts
- app/actions/alat.ts
- components/calculator/AlatProduktivitasClient.tsx
- app/(dashboard)/calculator/alat/page.tsx
- tests/alat-produktivitas.test.ts (15 test)

**Simulator Pompa (8.h):**
- lib/pompa/head-loss.ts, types.ts, fitting-k.ts
- app/actions/pompa.ts
- components/pompa/PompaSimulatorClient.tsx, SystemCurveChart.tsx
- app/(dashboard)/reports/pompa/page.tsx, [projectId]/page.tsx
- tests/pompa-head-loss.test.ts (10 test)

### Navigation Menu Baru

- **Cost & Estimation** -> **Kalkulator Alat** (/calculator/alat, icon Wrench)
- **Reports** -> **Simulator Pompa** (/reports/pompa, icon Droplet)

### Statistik Session 12

| Metrik | Nilai |
|---|---|
| Total task selesai | 3 (8.m, 8.i, 8.h) |
| Migrations applied | 6 |
| Files created | 23+ |
| Unit tests baru | 35 (10 + 15 + 10) |
| Total unit tests | 52 |
| Commits | 6 |
| Durasi | ~8 jam |

### Fase 8 - Status Final

**Fase 8 = 100% (13/13 core DONE)**

- 8.a Multi-User Invite
- 8.b HSD Enrichment (78.8% - partial, 8.b.2 opsional)
- 8.c AHSP Coverage (508 AHSP)
- 8.d Chunk Error Auto-Reload
- 8.e Force-dynamic 5 routes
- 8.f Import RAB dari Excel
- 8.g PDF RAB + Logo
- 8.h Simulator Head Loss Pompa
- 8.i Kalkulator Produktivitas Alat
- 8.j UI Audit Log AHSP
- 8.k Generator AHSP baru
- 8.l Master Faktor Referensi
- 8.m HSD Alat Otomatis

**Production URLs:**
- https://promanage-next.engineringf.workers.dev/settings/projects/[id]/hsd
- https://promanage-next.engineringf.workers.dev/calculator/alat
- https://promanage-next.engineringf.workers.dev/reports/pompa/[projectId]

---

## 2026-10-09 — Session 40K (ACTIVE)

### Changed (no migration needed)

| Area | Change | Impact |
|------|--------|--------|
| Resource Graph | Union `task_resources` + `assignments` | Read-only query, no schema change |
| Task Sheet | Inline edit (name, dur, priority, assignee) | Uses existing `updateTask` action |
| Task Sheet | Column resize + sticky ID/WBS | UI only, no schema change |

### Commits
9cf4c4a feat(resource-graph): union AHSP + Manual workload
ea10692 feat(task-sheet): inline edit + resize + sticky + keyboard (Fase 1)
c01a844 fix(task-sheet): name cell emoji-safe
95437a0 fix(editable-cells): Enter save + savingRef + w-full

**No DB migration required.**

---

## 2026-10-09 — Session 40J (CLOSED)

### Bug Fixes (no migration needed)

- createAHSP now inserts `is_master: false` + working copy fields (uses existing columns)
- bulkDuplicateAHSP removed `notes` column from `ahsp_components` insert
- calculator page fetches `getKategoriSdaList()` + passes prop
- master-ahsp filter changed `.is('parent_ahsp_id', null)` → `.eq('is_master', true)`
- AHSPTabsSwitcher passes `mode="working"` to AHSPCard
- deleteWorkingAHSP removed `.eq('org_id', orgId)` filter (working copy org_id=NULL)
- HSD dropdown uses `.or('org_id.is.null,org_id.eq.${orgId}')`
- HSD dropdown added project filter for isolation

### New Feature

- `updateComponentPrice` — edit harga komponen (manual/shared)
  - Manual: update `master_hsd` row project-scoped
  - Shared: upsert `project_hsd_overrides`
  - Uses existing tables (no new schema)

### Commits
cb59abf fix(ahsp): createAHSP as working copy + remove notes
434c00c fix(ahsp): kategori SDA dropdown + master filter + working mode + delete org_id
72b7cc4 fix(hsd): dropdown include master_hsd.org_id NULL
cfa4798 feat(hsd): edit harga komponen inline + cleanup
48bd6da fix(hsd): strict per-project isolation

**No DB migration required** — all fixes use existing schema.

### Existing Migrations Referenced

- `007b_master_kategori_sda.sql`
- `007d_project_hsd_overrides.sql`
- `011_hsd_project_specific.sql`
- `013b_project_hsd_alat_overrides.sql`

---

---

## 2026-10-09 - Session 40K

### DB Migrations (Manual, sudah dijalankan)

ALTER TABLE public.ahsp_components ADD COLUMN IF NOT EXISTS harsat_override NUMERIC NULL;
ALTER TABLE public.task_resources ADD COLUMN IF NOT EXISTS unit_price NUMERIC NULL;
NOTIFY pgrst, 'reload schema';

### Code Changes
- updateComponentHarsat, updateProjectHSDPrice, createManualProjectHSD, addManualAHSPComponent
- listAHSPForTask filter working copy only
- getTasksByProject cost rollup + robust fallback
- Cache: no-store headers, staleTimes 0, noStore()

### Known Bug
Task row Cost RAB masih base price. Detail lengkap di SESSION.md dan HANDOFF.md.

---
