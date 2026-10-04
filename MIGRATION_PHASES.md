# Ã°Å¸â€œâ€¹ MIGRATION PHASES Ã¢â‚¬â€ ProManage v2

**Last updated:** 2026-10-04
**Total Fase:** 0 s.d. 8 (Fase 0Ã¢â‚¬â€œ7 = 100% DONE)

Auto-updated as we progress. Ã¢Å“â€¦ = Done Ã‚Â· Ã¢Â¬Å“ = Not done Ã‚Â· Ã°Å¸Å¸Â¡ = In progress Ã‚Â· Ã¢Å¡Âª = Not Started

---

## Ã°Å¸â€œÅ  Status Ringkas

| Fase | Nama | Mulai | Selesai | Status | Progress |
|:----:|------|:-----:|:-------:|:------:|:--------:|
| 0 | Persiapan + CI/CD | 2026-10-02 | 2026-10-02 | Ã¢Å“â€¦ DONE | 100% |
| 1 | Auth + Layout + Multi-Tenant | 2026-10-02 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| 2 | Task Management Core | 2026-10-02 | 2026-10-02 | Ã¢Å“â€¦ DONE | 100% |
| 3 | CPM Scheduler | 2026-10-02 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| 4 | Gantt Chart | 2026-10-03 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| 5 | AHSP & Calculator (SE 47/2026) | 2026-10-02 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| 6 | Reports + Multi-Project + Access Control | 2026-10-02 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| 7 | Resource Explosion + HSD Override + Density | 2026-10-03 | 2026-10-03 | Ã¢Å“â€¦ DONE | 100% |
| 8 | Backlog (Multi-User, Enrichment, Fitur Baru) | 2026-10-03 | Ã¢â‚¬â€ | Ã°Å¸Å¸Â¡ IN PROGRESS | **69% (9/13)** |

---

## Ã°Å¸Å½Â¯ FASE 0 Ã¢â‚¬â€ Persiapan + CI/CD Ã¢Å“â€¦ COMPLETE

**Target:** 1 minggu
**Aktual:** 1 hari (2026-10-02)
**Goal:** Akun, tools, repo, schema DB siap pakai.

### 0.1 Ã¢â‚¬â€ Akun & Services Ã¢Å“â€¦

- [x] Akun Supabase
- [x] Akun Cloudflare
- [x] Akun Sentry
- [x] Akun Resend (opsional)
- [x] ~~Akun Stripe~~ Ã¢â‚¬â€ **DIHAPUS** (beralih Free Multi-User)
- [x] GitHub repo `promanage-next`

### 0.2 Ã¢â‚¬â€ Tools Lokal Ã¢Å“â€¦

- [x] Node.js 20+
- [x] pnpm 8.15.0
- [x] Supabase CLI

### 0.3 Ã¢â‚¬â€ Project Setup Ã¢Å“â€¦

- [x] Folder `D:\promanage-next`
- [x] Next.js 16.3.8 + TypeScript + Tailwind v4
- [x] shadcn/ui (preset Nova, base Base UI)
- [x] Dependencies (Supabase, Chart.js, Zustand, TanStack Table, react-hook-form, zod, sonner, next-themes)
- [x] 21 components shadcn/ui installed
- [x] `.env.local`, `.gitignore`, `.prettierrc`, `.vscode/settings.json`
- [x] Dev server test OK

### 0.4 Ã¢â‚¬â€ Supabase Setup Ã¢Å“â€¦

- [x] Project region **Singapore (ap-southeast-1)**
- [x] Schema SQL `001_initial_schema.sql` Ã¢â‚¬â€ **15 tabel**
- [x] RLS policies `002_rls_policies.sql` Ã¢â‚¬â€ **16 policies**
- [x] `public.user_org_id()` helper function
- [x] TypeScript types generated
- [x] Client: `client.ts`, `server.ts`, `admin.ts`, `middleware.ts`
- [x] `/api/health` Ã¢â€ â€™ `ok: true`

### 0.5 Ã¢â‚¬â€ Cloudflare Workers Ã¢Å“â€¦

- [x] `@opennextjs/cloudflare` + `wrangler` installed
- [x] `wrangler.toml` (compatibility: `nodejs_compat`)
- [x] `open-next.config.ts`
- [x] Connect Cloudflare Workers Ã¢â€ â€™ GitHub repo
- [x] First deploy + verify production URL
- [x] `/api/health` di production OK

### 0.6 Ã¢â‚¬â€ CI/CD Setup Ã¢Å“â€¦

- [x] `.github/workflows/ci.yml` (lint + build test)
- [x] Auto-deploy via Cloudflare Git Integration
- [x] Push commit Ã¢â€ â€™ CI jalan Ã¢â€ â€™ auto-deploy Ã¢Å“â€¦

### 0.7 Ã¢â‚¬â€ Verifikasi Akhir Ã¢Å“â€¦

- [x] `pnpm dev` Ã¢â€ â€™ localhost:3000
- [x] `/api/health` Ã¢â€ â€™ `{ ok: true }`
- [x] Test query Supabase dari Next.js
- [x] Deploy sukses Ã¢â€ â€™ `promanage-next.engineringf.workers.dev`

**Ã°Å¸Å½Â¯ Deliverable:** Project Next.js jalan lokal, terhubung Supabase, auto-deploy Cloudflare. Ã¢Å“â€¦

---

## Ã°Å¸Å½Â¯ FASE 1 Ã¢â‚¬â€ Auth + Layout + Multi-Tenant Ã¢Å“â€¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 2 hari (2026-10-02 Ã¢â€ â€™ 2026-10-03)
**Goal:** User bisa login, lihat layout dashboard, logout.

### 1.1 Ã¢â‚¬â€ Supabase Auth + Google OAuth Ã¢Å“â€¦

**Google Cloud:**
- [x] Project "ProManage Next.js"
- [x] Google+ API + People API enabled
- [x] OAuth Consent Screen (External, Testing)
- [x] Test user: `engineeringf@gmail.com`
- [x] Scopes: userinfo.email, userinfo.profile, openid
- [x] OAuth Client ID + Secret

**Supabase:**
- [x] Google Provider enabled
- [x] Email Provider enabled
- [x] URL Configuration (Site URL + 4 redirects)

**Next.js Integration:**
- [x] `lib/supabase/auth.ts` helpers
- [x] `app/auth/callback/route.ts` OAuth handler
- [x] `app/auth/signout/route.ts` logout
- [x] Route protection
- [x] `app/login/page.tsx` (Suspense-wrapped)
- [x] `app/dashboard/page.tsx` protected
- [x] **Login flow END-TO-END verified** Ã¢Å“â€¦

### 1.2 Ã¢â‚¬â€ Dashboard Layout + Polish Ã¢Å“â€¦

- [x] `lib/config/navigation.ts` Ã¢â‚¬â€ 6 groups, 11 menu items
- [x] `components/layout/Sidebar.tsx` collapsible
- [x] `components/layout/Topbar.tsx` user menu
- [x] `app/(dashboard)/layout.tsx` route group
- [x] Responsive (desktop fixed, mobile drawer)
- [x] Sidebar collapse persisted (localStorage)
- [x] User dropdown: Profile, Settings, Sign out
- [x] Build Verified

### 1.3 Ã¢â‚¬â€ Placeholder Pages + Shared Components Ã¢Å“â€¦

**Shared components:**
- [x] `components/shared/page-header.tsx`
- [x] `components/shared/empty-state.tsx`

**11 Placeholder pages:**
- [x] `/gantt`, `/tasks`, `/tracking`, `/baseline`, `/resources`, `/calculator`, `/hsd`, `/scurve`, `/lookahead`, `/evm`, `/settings`
- [x] Build sukses (20/20 static pages)

### 1.4 Ã¢â‚¬â€ Organization + Profile Settings Ã¢Å“â€¦

**Database:**
- [x] SQL trigger `handle_new_user()` auto-create profile
- [x] Split RLS policy `profiles` (own + org)
- [x] RLS INSERT `organizations`

**Server Actions:**
- [x] `lib/supabase/queries.ts` Ã¢â‚¬â€ getCurrentProfile, getCurrentOrganization
- [x] `lib/supabase/admin.ts` Ã¢â‚¬â€ admin client
- [x] `app/actions/organization.ts` Ã¢â‚¬â€ CRUD
- [x] `app/actions/profile.ts` Ã¢â‚¬â€ updateProfile

**Pages:**
- [x] `/onboarding` wizard
- [x] `/settings/profile` + `/settings/organization`
- [x] Settings tabs layout

### 1.5 Ã¢â‚¬â€ Deployment + E2E Test Ã¢Å“â€¦

- [x] Cloudflare auto-deploy
- [x] Rename `middleware.ts` Ã¢â€ â€™ `proxy.ts` (fix Next.js 16 warning)
- [x] Error boundary (`app/error.tsx`) + 404 (`app/not-found.tsx`)
- [x] Loading skeleton
- [x] Replace Base UI Sheet Ã¢â€ â€™ native drawer (fix #31)
- [x] Replace Base UI DropdownMenu Ã¢â€ â€™ native HTML
- [x] Disable prefetch sidebar (fix 503 Cloudflare edge)
- [x] E2E test: login Ã¢â€ â€™ dashboard Ã¢â€ â€™ settings Ã¢â€ â€™ sign out Ã¢Å“â€¦

### 1.6 Ã¢â‚¬â€ Deployment Production Ã¢Å“â€¦

- [x] Deploy Cloudflare Workers (bukan Pages)
- [ ] Custom domain Ã¢â‚¬â€ OPSIONAL, ditunda
- [x] Test auth flow E2E

**Ã°Å¸Å½Â¯ Deliverable:** Login/logout, layout dashboard, deploy production. Ã¢Å“â€¦

---

## Ã°Å¸Å½Â¯ FASE 2 Ã¢â‚¬â€ Task Management Core Ã¢Å“â€¦ COMPLETE

**Target:** 3 minggu
**Aktual:** 1 hari (2026-10-02)

### 2.1 Ã¢â‚¬â€ Data Migration (Sheets Ã¢â€ â€™ Supabase) Ã¢Å“â€¦

- [x] Create default project `DJS-2026`
- [x] Export Tasks tab sebagai TSV
- [x] `scripts/import-tasks.mjs`
- [x] Handle Indonesian format (`54450000,00`, `337.482.700.000`)
- [x] **51 tasks** imported (0 failed)
- [x] WBS hierarchy preserved

**Evidence:** Supabase table `tasks` = 51 rows

### 2.2 Ã¢â‚¬â€ Task Sheet View Ã¢Å“â€¦

- [x] `lib/supabase/project.ts` Ã¢â‚¬â€ `getCurrentProject()`
- [x] `lib/supabase/tasks.ts` Ã¢â‚¬â€ `getTasksByProject()`
- [x] `components/tasks/TaskSheet.tsx` Ã¢â‚¬â€ TanStack Table **v8.21.3** (downgrade dari v9 alpha)
- [x] Kolom: ID, WBS, Name, DUR, START, FINISH, %, PRI, ASSIGNEE, COST
- [x] Sorting + global search
- [x] WBS indent (outline_level Ãƒâ€” 16px)
- [x] Summary/critical row styling
- [x] Priority badges + progress bar
- [x] 51 tasks render sempurna Ã¢Å“â€¦

### 2.3 Ã¢â‚¬â€ CRUD Tasks Ã¢Å“â€¦

- [x] `app/actions/tasks.ts` Ã¢â‚¬â€ create/update/delete/updateProgress
- [x] `components/tasks/TaskFormDialog.tsx` Ã¢â‚¬â€ 11 fields
- [x] `components/tasks/DeleteConfirmDialog.tsx`
- [x] Duplicate key handling + WBS trailing-dot sanitize
- [x] E2E test: create "T100" Ã¢â€ â€™ delete Ã¢Å“â€¦

### 2.4 Ã¢â‚¬â€ WBS Hierarchy Ã¢Å“â€¦

- [x] `lib/tasks-hierarchy.ts` Ã¢â‚¬â€ getVisibleTasks, hasChildren, countDescendants
- [x] Chevron Ã¢â€“Â¼/Ã¢â€“Â¶ toggle collapse
- [x] Toolbar Collapse All + Expand All
- [x] Persist di localStorage
- [x] Counter + info bar
- [x] Test verified

### 2.5 Ã¢â‚¬â€ Real-time Sync Ã¢Å“â€¦

- [x] Enable Realtime di Supabase
- [x] `hooks/useRealtimeTasks.ts` Ã¢â‚¬â€ auto-reconnect exponential backoff
- [x] Live indicator (`Ã¢â€”Â LIVE` / `Ã¢â€”â€¹ OFFLINE`)
- [x] Debounced refresh (300ms)
- [x] Toast info saat perubahan dari user lain
- [x] Skip toast kalau sendiri yang trigger
- [x] Multi-browser test verified Ã¢Å“â€¦

### 2.6 Ã¢â‚¬â€ Import/Export CSV Ã¢Å“â€¦

- [x] Export tasks ke CSV/XLSX/TSV (`ExportMenu.tsx`)
- [x] Import dari CSV upload (`ImportDialog.tsx` + `bulkImportTasks`)
- [x] Validate + preview sebelum import
- [x] Round-trip test verified Ã¢Å“â€¦

**Ã°Å¸Å½Â¯ Deliverable:** Task Sheet + CRUD + WBS + Realtime + Import/Export. Ã¢Å“â€¦

---

## Ã°Å¸Å½Â¯ FASE 3 Ã¢â‚¬â€ CPM Scheduler Ã¢Å“â€¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 2 hari (2026-10-02 Ã¢â€ â€™ 2026-10-03)
**Goal:** Backend CPM yang hitung ES/EF/LS/LF/Slack/Critical.

### 3.1 Ã¢â‚¬â€ Port Logic Ã¢Å“â€¦

- [x] Port `scheduler.gs` Ã¢â€ â€™ `lib/cpm/scheduler.ts`
- [x] Type definitions (`lib/cpm/types.ts`)
- [x] Handle 7 constraint types (ASAP, MSO, MFO, SNET, SNLT, FNET, FNLT)

### 3.2 Ã¢â‚¬â€ Unit Tests Ã¢Å“â€¦

- [x] **17 unit tests passing** dengan Vitest
- [x] Test forward pass, backward pass, constraint handling
- [x] Test cycle detection, error handling, critical path

### 3.3 Ã¢â‚¬â€ Integration Ã¢Å“â€¦

- [x] Recalculate schedule via Server Action
- [x] Auto-trigger saat task CRUD
- [x] Manual trigger dari UI

### 3.4 Ã¢â‚¬â€ Verification Ã¢Å“â€¦

- [x] Import 51 tasks dari GAS
- [x] Hasil konsisten (unit tests passed)

**Ã°Å¸Å½Â¯ Deliverable:** CPM backend full functional. Ã¢Å“â€¦

---

## Ã°Å¸Å½Â¯ FASE 4 Ã¢â‚¬â€ Gantt Chart Ã¢Å“â€¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 1 hari (2026-10-03)

### 4.1 Ã¢â‚¬â€ Library Selection Ã¢Å“â€¦

- [x] Custom implementation (React + Tailwind + SVG) Ã¢â‚¬â€ tidak pakai library

### 4.2 Ã¢â‚¬â€ Rendering Ã¢Å“â€¦

- [x] Timeline header (3 zoom: Hari/Minggu/Bulan)
- [x] Task bar warna (summary/normal/critical/milestone)
- [x] Today line (merah vertikal)
- [x] Progress bar overlay

### 4.3 Ã¢â‚¬â€ Interactivity Ã¢Å“â€¦

- [x] Click to select + detail panel
- [x] Auto-scroll ke today
- [x] Zoom toggle
- [~] Drag-drop Ã¢â‚¬â€ **ditunda**

### 4.4 Ã¢â‚¬â€ Dependencies Ã¢Å“â€¦

- [x] SVG overlay dependency lines (FS)
- [x] Arrow markers + elbow routing
- [~] SS, FF, SF Ã¢â‚¬â€ **ditunda**

### 4.5 Ã¢â‚¬â€ Performance Ã¢Å“â€¦

- [x] Memoization, < 1s untuk 51 task

**Ã°Å¸Å½Â¯ Deliverable:** Gantt Chart interactive. Ã¢Å“â€¦

---

## Ã°Å¸Å½Â¯ FASE 5 Ã¢â‚¬â€ AHSP & Calculator (SE 47/2026) Ã¢Å“â€¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 2 hari (2026-10-02 Ã¢â€ â€™ 2026-10-03)
**Goal:** Calculator + HSD + Compliance SE DJBK 47/2026.

### 5.a Ã¢â‚¬â€ UI Import CSV Dialog (F1) Ã¢Å“â€¦

- [x] `components/ahsp/AHSPImportDialog.tsx`
- [x] Upload CSV via xlsx parser
- [x] Validasi kolom (ahsp_code, description, unit, component_type, hsd_code, coefficient)
- [x] Preview grouped AHSP + komponen
- [x] Toast sukses/gagal

### 5.b Ã¢â‚¬â€ Parse Excel Ã¢â€ â€™ CSV Ã¢â€ â€™ Import Ã¢Å“â€¦

- [x] `scripts/xlsx-to-csv.ts` Ã¢â‚¬â€ konverter Excel Ã¢â€ â€™ CSV
- [x] Parse `AHSP_SDA_2026_SE47_LENGKAP.xlsx` Ã¢â€ â€™ CSV (1042 baris)
- [x] **Batch import** (785 query Ã¢â€ â€™ 10 query, 3 menit Ã¢â€ â€™ 10 detik)
- [x] **125 AHSP** + **660 komponen** ter-import

### 5.c Ã¢â‚¬â€ Coverage & Cleanup Ã¢Å“â€¦

- [x] 507 AHSP total di CSV (125 dengan komponen, 382 kosong)
- [x] Cleanup konflik HSD (U1 Ã¢â€ â€™ L.01, M1 Ã¢â€ â€™ M.05.a, A1 Ã¢â€ â€™ E.11.a)
- [x] Fix `is_normative` distribusi (79 A.1 Normatif, 17 A.2, 30 A.3 Informatif)

### 5.d Ã¢â‚¬â€ Seed HSD Ã¢Å“â€¦

- [x] Seed 89 HSD placeholder + 21 existing = **110 kode HSD**
- [x] Harga estimasi nasional PUPR 2025/2026
- [x] Rename `(placeholder)` di names

### 5.e Ã¢â‚¬â€ P0 Compliance Ã¢Å“â€¦

- **P0-1:** Guard `is_normative` di `addAHSPComponent`, `updateAHSPComponent`, `removeAHSPComponent` Ã¢Å“â€¦
- **P0-2:** Badge "Tidak Patuh" kalau overhead > 15% / SMKK > 5% Ã¢Å“â€¦

### 5.f Ã¢â‚¬â€ Working Copy Architecture Ã¢Å“â€¦

- [x] `parent_ahsp_id`, `working_owner_id`, `regulation_version`, `is_master`
- [x] `duplicateAHSP()`, `deleteWorkingAHSP()`, `listMasterAHSP()`, `listWorkingAHSP()`
- [x] UI tab Master/Working + tombol Duplikat + filter proyek

**Ã°Å¸Å½Â¯ Deliverable:** AHSP system lengkap sesuai SE 47/2026. Ã¢Å“â€¦

---

## Ã°Å¸Å½Â¯ FASE 6 Ã¢â‚¬â€ Reports + Multi-Project + Access Control Ã¢Å“â€¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 2 hari (2026-10-02 Ã¢â€ â€™ 2026-10-03)

### 6.1 Ã¢â‚¬â€ Reports Ã¢Å“â€¦

- [x] S-Curve (Chart.js)
- [x] Resource Graph + Histogram
- [x] EVM Dashboard (SPI, CPI, EAC, VAC)
- [x] Tracking Table + Tracking Gantt
- [x] Lookahead 1-week view
- [x] Cost Table + Variance Table
- [x] Export PDF (jsPDF) + Excel (ExcelJS)
- [x] Print layout (`@media print`)

### 6.2 Ã¢â‚¬â€ Multi-Project Extended Fields Ã¢Å“â€¦

- [x] Extend `projects` table: lokasi, contract_number, contract_date, sppmk_date, contract_value, owner_name, owner_address, company_name, company_address, company_phone, company_email, company_logo_url, notes
- [x] `components/settings/ProjectForm.tsx` Ã¢â‚¬â€ full form dengan sections
- [x] Pages: `/settings/projects`, `/settings/projects/new`, `/settings/projects/[id]`

### 6.3 Ã¢â‚¬â€ Access Control Ã¢Å“â€¦

- [x] Table `project_members` + auto-assign creator as owner
- [x] `lib/auth/project-access.ts` Ã¢â‚¬â€ `assertProjectAccess()`, `listUserProjectIds()`
- [x] Guard di semua server actions
- [x] Role: `owner` / `member` / `viewer`

### 6.4 Ã¢â‚¬â€ Sidebar Menu Ã¢Å“â€¦

- [x] Tambah menu "Projects" di section Configuration
- [x] `lib/config/navigation.ts` updated

**Ã°Å¸Å½Â¯ Deliverable:** Reports + Multi-Project + Access Control. Ã¢Å“â€¦

---

## Ã°Å¸Å½Â¯ FASE 7 Ã¢â‚¬â€ Resource Explosion + HSD Override + Density Ã¢Å“â€¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 1 hari (2026-10-03)
**Goal:** Auto-hitung kebutuhan resource + override per project.

### 7.a Ã¢â‚¬â€ HSD Reference + Override Ã¢Å“â€¦

- [x] Table `project_hsd_overrides` (project_id, hsd_id, override_base_price, override_actual_price)
- [x] Table `master_unit_conversion` (14 default konversi)
- [x] Table `project_unit_conversion_overrides`
- [x] `lib/ahsp/project-hsd.ts` Ã¢â‚¬â€ `getProjectHSDBook()`, `getProjectUnitConversions()`, `convertUnit()`

### 7.b Ã¢â‚¬â€ Resource Explosion Engine Ã¢Å“â€¦

- [x] Table `task_resources` (task_id, hsd_id, coefficient, volume, total_native, total_normalized, dll)
- [x] Extend `tasks`: `ahsp_id`, `volume`, `volume_unit`, `resource_exploded_at`
- [x] `lib/ahsp/resource-explosion.ts` Ã¢â‚¬â€ `explodeTaskResources()`, `rollupProjectResources()`, `explodeAllProjectTasks()`
- [x] Auto-convert satuan (JamÃ¢â€ â€™OH, kgÃ¢â€ â€™mÃ‚Â³ dengan density per project)

### 7.c Ã¢â‚¬â€ Task AHSP + Volume Integration Ã¢Å“â€¦

- [x] Section "AHSP & Volume" di `TaskFormDialog.tsx`
- [x] Kolom AHSP + VOL di `TaskSheet.tsx`
- [x] Tombol Ã°Å¸â€œÂ¦ Resource dialog
- [x] `components/tasks/TaskResourcesDialog.tsx`

### 7.c.1 Ã¢â‚¬â€ Recalc Resource Button Ã¢Å“â€¦

- [x] Batch explode semua task di project (1 tombol)
- [x] Toolbar TaskSheet

### 7.d Ã¢â‚¬â€ HSD Book UI per Project Ã¢Å“â€¦

- [x] Halaman `/settings/projects/[id]/hsd`
- [x] `components/settings/ProjectHSDBook.tsx` Ã¢â‚¬â€ 3 tab (Upah/Bahan/Alat)
- [x] Inline edit + badge OVR + tombol Reset
- [x] Export CSV

### 7.e Ã¢â‚¬â€ Resource Sheet Rollup Ã¢Å“â€¦

- [x] Halaman `/resources`
- [x] `components/resources/ResourceSheetClient.tsx`
- [x] Stat cards (Upah/Bahan/Alat)
- [x] Filter tabs + Export CSV
- [x] `getProjectResourceRollup()` server action

### 7.f Ã¢â‚¬â€ Density Config UI per Project Ã¢Å“â€¦

- [x] Halaman `/settings/projects/[id]/units`
- [x] `components/settings/ProjectDensityConfig.tsx`
- [x] Edit factor + label density + badge OVR
- [x] Isolasi antar project terbukti Ã¢Å“â€¦

**Ã°Å¸Å½Â¯ Deliverable:** Resource explosion + override system lengkap. Ã¢Å“â€¦

---

## Ã°Å¸Å½Â¯ FASE 8 Ã¢â‚¬â€ Backlog Ã°Å¸Å¸Â¡ IN PROGRESS (54% Ã¢â‚¬â€ 7/13 DONE)

**Status:** Ã°Å¸Å¸Â¡ IN PROGRESS (7/13 done Ã¢â‚¬â€ 8.a, 8.b partial, 8.c, 8.d, 8.e, 8.g, 8.a-bonus)
**Prioritas:** Data completeness + fitur medium selesai. Berikutnya: 8.f, 8.b.2

### Ã°Å¸Å¸Â¢ Prioritas Tinggi (Quick Wins) Ã¢â‚¬â€ 5/5 DONE

#### 8.a Ã¢â‚¬â€ Ã¢Å“â€¦ DONE Ã¢â‚¬â€ Multi-User Invite Flow
**Effort:** 4Ã¢â‚¬â€œ6 jam (aktual: ~8 jam dengan 10 bonus fitur)
- [x] Halaman `/settings/projects/[id]/members` Ã¢â‚¬â€ list + tombol Invite
- [x] Generate invite token + expiry
- [x] Landing page `/invite/[token]` untuk auto-join
- [x] RLS policy di level DB (defense-in-depth)
- [x] Multi-tenant role hierarchy (owner/admin/member)
- [x] Approval flow (admin invite Ã¢â€ â€™ pending Ã¢â€ â€™ owner approve)
- [x] Owner settings UI: promote/demote/remove user
- [x] Role-aware sidebar + server-side guards
- [x] Project archive (archived_at/deleted_at) + audit log
- **Commits:** 4da4b5c, 7be9601, cc6450d, 58742a4, 05d0455, 85f8f7f, 1de7f19

**Value:** Kolaborasi tim actual Ã¢â‚¬â€ staff bisa join project via link Ã¢Å“â€¦

#### 8.b Ã¢â‚¬â€ Ã°Å¸Å¸Â¡ PARTIAL Ã¢â‚¬â€ Enrich HSD Names (78.8%)
**Effort:** 1Ã¢â‚¬â€œ2 jam (aktual: ~4 jam dengan parser PDF)
- [x] Parser v4.2 (`parse_lampiran_iv_v5.py`) Ã¢â‚¬â€ 4903 rows dari PDF
- [x] Extract `hsd_description` + `hsd_unit` + `harga_satuan` + `jumlah_harga`
- [x] 211 unique HSD, coverage 1969/2498 rows (78.8%)
- [x] Formula OK 90.4%
- [x] Bug fixes: RE_AHSP anchor, To.X prefix, multi-line merge
- [ ] **8.b.2 PENDING:** Fetch Lampiran I untuk 89 missing HSD (top: M.77.d 93 rows, M.04.a.3 60, M.52.d 59, M.73.a 30)
- **Commits:** e084add, 9fd304c

**Value:** Data lebih informatif Ã¢â‚¬â€ nama jelas, bukan kode only Ã°Å¸Å¸Â¡ (target 95%)

#### 8.c Ã¢â‚¬â€ Ã¢Å“â€¦ DONE Ã¢â‚¬â€ Import 382 AHSP Kosong
**Effort:** 1 jam (aktual: ~4 jam termasuk patch dialog + test)
- [x] Migrasi 008: kolom `estimated` + `estimated_from` di `master_ahsp`
- [x] Patch `ImportAHSPRow` interface Ã¢â‚¬â€ tambah flag audit
- [x] Parser terima baris `INFORMATIONAL` (AHSP tanpa komponen)
- [x] Badge visual di preview: Verified / Est. / Tanpa Komponen
- [x] Toast breakdown: `verified_count` + `estimated_count`
- [x] Test passed subset 6 AHSP (4 verified + 2 estimated)
- [x] Full import v6: **508 AHSP Ã‚Â· 2347 komponen Ã‚Â· 317 verified Ã‚Â· 191 estimated**
- [x] Upsert by `(org_id, ahsp_code)` Ã¢â‚¬â€ replace, bukan duplicate Ã¢Å“â€¦
- [x] Komponen di-delete + re-insert (hindari orphan)
- **Commit:** 7066278

**Value:** Coverage 100% Ã¢â‚¬â€ semua AHSP tersedia Ã¢Å“â€¦

#### 8.d Ã¢â‚¬â€ Ã¢Å“â€¦ DONE Ã¢â‚¬â€ Chunk Error Auto-Reload
**Effort:** 30 min (aktual ~1.5 jam termasuk troubleshoot Cloudflare)
- [x] ~~Generate `version.json` di build time~~ (approach alternatif: chunk handler)
- [x] Patch `app/error.tsx` + add `app/global-error.tsx` (ChunkLoadError handler)
- [x] Cache-Control header `next.config.ts` (efektif untuk JS chunks)

**Value:** Deploy tanpa stale chunks Ã¢â‚¬â€ auto-reload otomatis saat chunk 404. Commit: `aebb28a`

#### 8.e Ã¢â‚¬â€ Ã¢Å“â€¦ DONE Ã¢â‚¬â€ Force Dynamic 5 Routes
**Effort:** 30 min
- [x] Tambah `export const dynamic = 'force-dynamic'` di:
  - `/baseline`, `/evm`, `/lookahead`, `/settings`, `/tracking`
  - `/evm` via `evm/layout.tsx` (Client Component Ã¢â‚¬â€ config di layout)
- [x] Verify tidak di-render static Ã¢â‚¬â€ build output semua `Ã†â€™` (Dynamic)
**Value:** Halaman dengan cookies render benar. Commit: `f76ba10`

#### 8.g Ã¢â‚¬â€ Ã¢Å“â€¦ DONE Ã¢â‚¬â€ Print/PDF RAB dengan Logo
**Effort:** 2 jam (aktual: ~3 jam termasuk UI cleanup)
- [x] Supabase Storage bucket `company-logos` + RLS policies
- [x] Upload logo UI di `/settings/projects/[id]` (`CompanyLogoUpload`)
- [x] Server action `uploadCompanyLogo()` + `deleteCompanyLogo()`
- [x] PDF generator (jsPDF + autotable):
  - Cover page (logo + proyek + total)
  - RAB table (WBS + volume + harga)
  - Rekap resources (Upah/Bahan/Alat)
  - Lembar pengesahan
- [x] Halaman `/reports/rab/[projectId]`
- [x] Tombol Print Preview + Download PDF
- [x] **Bonus UI cleanup:** rename "Calculator AHSP" Ã¢â€ â€™ "AHSP", hapus duplikasi header "Settings" + tabs, Topbar per-user (nama + initials dari `full_name`), sidebar "Settings" Ã¢â€ â€™ "Profile"
- **Commits:** a14238a, 1c9c80b, 87e1e63

**Value:** Output PDF profesional dengan header perusahaan Ã¢Å“â€¦

### Ã°Å¸Å¸Â¡ Prioritas Sedang Ã¢â‚¬â€ 0/3 DONE

#### 8.f Ã¢â‚¬â€ Import RAB dari Excel
**Effort:** 3Ã¢â‚¬â€œ4 jam
- [ ] Parser RAB lama Ã¢â€ â€™ Task + AHSP
- [ ] Auto-generate resources + assignment
- [ ] Preview + confirm dialog

**Value:** Migrasi data dari sistem lama lebih cepat

#### 8.h Ã¢â‚¬â€ Simulator Head Loss Pompa (P3-1)
**Effort:** 6 jam
- [ ] 10 komponen perhitungan head loss
- [ ] Diagram + tabel input
- [ ] Report hasil

**Value:** Fitur engineering tingkat lanjut

#### 8.i Ã¢â‚¬â€ Kalkulator Produktivitas Alat (P2-1)
**Effort:** 6 jam
- [ ] Rumus Q = (V Ã‚Â· Fb Ã‚Â· Fa Ã‚Â· 60) / (Ts Ã‚Â· Fv Ã‚Â· Fk)
- [ ] Database alat + parameter
- [ ] Auto-generate AHSP A.3

**Value:** Generator AHSP alat otomatis

### Ã°Å¸â€Â´ Prioritas Rendah Ã¢â‚¬â€ 0/4 DONE

#### 8.j Ã¢â‚¬â€ UI Audit Log AHSP
**Effort:** 2 jam
- [ ] Halaman `/settings/audit/ahsp`
- [ ] Table `ahsp_audit_log` viewer
- [ ] Filter by date/user/action

#### 8.k Ã¢â‚¬â€ Generator AHSP Baru (Duplikat A.3)
**Effort:** 8 jam
- [ ] Duplikat AHSP A.3 Informatif
- [ ] Sesuaikan jarak/faktor/parameter
- [ ] Wizard interaktif

#### 8.l Ã¢â‚¬â€ Master Faktor Referensi (P1-1)
**Effort:** 2 jam
- [ ] Table `master_faktor_referensi`
- [ ] Seed 15 tabel faktor dari SE 47/2026 (A.1, A.5, A.6, A.10, A.12, A.17, A.24, 6.A.1, 6.A.4)
- [ ] UI viewer

#### 8.m Ã¢â‚¬â€ HSD Alat Otomatis (P1-3)
**Effort:** 4 jam
- [ ] Formula Tabel II.1 (Pasal 9)
- [ ] Auto-calculate HSD alat dari komponen (B, C, D, E, F, G)
- [ ] Integration dengan `hsd_alat_detail`

### Ã°Å¸Å½Â¯ Rencana Eksekusi Fase 8

**Rekomendasi urutan:**
1. Ã¢Å“â€¦ **8.d + 8.e** (DONE 2026-10-03) Ã¢â‚¬â€ Quick wins
2. Ã¢Å“â€¦ **8.a** (DONE 2026-10-03) Ã¢â‚¬â€ Multi-user invite
3. Ã¢Å“â€¦ **8.b partial + 8.c** (DONE 2026-10-04) Ã¢â‚¬â€ Data completeness
4. Ã¢Å“â€¦ **8.g** (DONE 2026-10-04) Ã¢â‚¬â€ PDF RAB dengan logo + UI cleanup
5. **8.f + 8.g** (5Ã¢â‚¬â€œ6 jam) Ã¢â‚¬â€ Output profesional
6. **8.h + 8.i** (12 jam) Ã¢â‚¬â€ Fitur engineering lanjutan
7. **8.b.2** (1Ã¢â‚¬â€œ2 jam) Ã¢â‚¬â€ Fetch 89 missing HSD
8. **8.jÃ¢â‚¬â€œ8.m** (16 jam) Ã¢â‚¬â€ Prioritas rendah

---

## Ã°Å¸â€œÅ’ Catatan Penting

### Perubahan dari Dokumen Lama

| Item | Lama | Baru |
|---|---|---|
| Stripe | Aktif | Ã¢ÂÅ’ **Dihapus** (Free Multi-User) |
| Fase 5 | Ã¢Å¡Âª Not Started | Ã¢Å“â€¦ **DONE** |
| Fase 6 | Ã¢Å¡Âª Not Started | Ã¢Å“â€¦ **DONE** (Reports + Multi-Project) |
| Fase 7 | Polish & Launch | Ã¢Å“â€¦ **DONE** (Resource Explosion) |
| Fase 8 | Tidak ada | Ã°Å¸Å¸Â¡ **PENDING** (Backlog) |
| Total Fase | 0Ã¢â‚¬â€œ7 | 0Ã¢â‚¬â€œ**8** |

### Konvensi Penomoran

- **Fase 0Ã¢â‚¬â€œ7** = Sudah selesai (100%)
- **Fase 8** = Backlog (semua item future)
- Sub-fase = `X.Y` (contoh: `5.a`, `5.b`) atau `X.Y.Z` (contoh: `7.c.1`)

### Update Log Format

Setiap update dokumen ini harus mencantumkan:
- **Tanggal** update
- **Fase/step** yang berubah
- **Status** dari Ã¢â€ â€™ ke
- **Bukti** (commit hash, screenshot, test result)

---

**Last updated:** 2026-10-04
**Next milestone:** 8.f (Import RAB), 8.b.2 (Fetch missing HSD), atau 8.j (UI Audit Log)