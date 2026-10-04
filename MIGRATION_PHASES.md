# ÃƒÂ°Ã…Â¸Ã¢â‚¬Å“Ã¢â‚¬Â¹ MIGRATION PHASES ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ProManage v2

**Last updated:** 2026-10-04
**Total Fase:** 0 s.d. 8 (Fase 0ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“7 = 100% DONE)

Auto-updated as we progress. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ = Done Ãƒâ€šÃ‚Â· ÃƒÂ¢Ã‚Â¬Ã…â€œ = Not done Ãƒâ€šÃ‚Â· ÃƒÂ°Ã…Â¸Ã…Â¸Ã‚Â¡ = In progress Ãƒâ€šÃ‚Â· ÃƒÂ¢Ã…Â¡Ã‚Âª = Not Started

---

## ÃƒÂ°Ã…Â¸Ã¢â‚¬Å“Ã…Â  Status Ringkas

| Fase | Nama | Mulai | Selesai | Status | Progress |
|:----:|------|:-----:|:-------:|:------:|:--------:|
| 0 | Persiapan + CI/CD | 2026-10-02 | 2026-10-02 | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE | 100% |
| 1 | Auth + Layout + Multi-Tenant | 2026-10-02 | 2026-10-03 | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE | 100% |
| 2 | Task Management Core | 2026-10-02 | 2026-10-02 | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE | 100% |
| 3 | CPM Scheduler | 2026-10-02 | 2026-10-03 | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE | 100% |
| 4 | Gantt Chart | 2026-10-03 | 2026-10-03 | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE | 100% |
| 5 | AHSP & Calculator (SE 47/2026) | 2026-10-02 | 2026-10-03 | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE | 100% |
| 6 | Reports + Multi-Project + Access Control | 2026-10-02 | 2026-10-03 | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE | 100% |
| 7 | Resource Explosion + HSD Override + Density | 2026-10-03 | 2026-10-03 | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE | 100% |
| 8 | Backlog (Multi-User, Enrichment, Fitur Baru) | 2026-10-03 | ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â | ÃƒÂ°Ã…Â¸Ã…Â¸Ã‚Â¡ IN PROGRESS | **69% (9/13)** |

---

## ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ FASE 0 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Persiapan + CI/CD ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ COMPLETE

**Target:** 1 minggu
**Aktual:** 1 hari (2026-10-02)
**Goal:** Akun, tools, repo, schema DB siap pakai.

### 0.1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Akun & Services ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Akun Supabase
- [x] Akun Cloudflare
- [x] Akun Sentry
- [x] Akun Resend (opsional)
- [x] ~~Akun Stripe~~ ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â **DIHAPUS** (beralih Free Multi-User)
- [x] GitHub repo `promanage-next`

### 0.2 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Tools Lokal ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Node.js 20+
- [x] pnpm 8.15.0
- [x] Supabase CLI

### 0.3 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Project Setup ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Folder `D:\promanage-next`
- [x] Next.js 16.3.8 + TypeScript + Tailwind v4
- [x] shadcn/ui (preset Nova, base Base UI)
- [x] Dependencies (Supabase, Chart.js, Zustand, TanStack Table, react-hook-form, zod, sonner, next-themes)
- [x] 21 components shadcn/ui installed
- [x] `.env.local`, `.gitignore`, `.prettierrc`, `.vscode/settings.json`
- [x] Dev server test OK

### 0.4 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Supabase Setup ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Project region **Singapore (ap-southeast-1)**
- [x] Schema SQL `001_initial_schema.sql` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â **15 tabel**
- [x] RLS policies `002_rls_policies.sql` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â **16 policies**
- [x] `public.user_org_id()` helper function
- [x] TypeScript types generated
- [x] Client: `client.ts`, `server.ts`, `admin.ts`, `middleware.ts`
- [x] `/api/health` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ `ok: true`

### 0.5 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Cloudflare Workers ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] `@opennextjs/cloudflare` + `wrangler` installed
- [x] `wrangler.toml` (compatibility: `nodejs_compat`)
- [x] `open-next.config.ts`
- [x] Connect Cloudflare Workers ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ GitHub repo
- [x] First deploy + verify production URL
- [x] `/api/health` di production OK

### 0.6 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â CI/CD Setup ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] `.github/workflows/ci.yml` (lint + build test)
- [x] Auto-deploy via Cloudflare Git Integration
- [x] Push commit ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ CI jalan ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ auto-deploy ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

### 0.7 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Verifikasi Akhir ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] `pnpm dev` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ localhost:3000
- [x] `/api/health` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ `{ ok: true }`
- [x] Test query Supabase dari Next.js
- [x] Deploy sukses ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ `promanage-next.engineringf.workers.dev`

**ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ Deliverable:** Project Next.js jalan lokal, terhubung Supabase, auto-deploy Cloudflare. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

---

## ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ FASE 1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Auth + Layout + Multi-Tenant ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 2 hari (2026-10-02 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ 2026-10-03)
**Goal:** User bisa login, lihat layout dashboard, logout.

### 1.1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Supabase Auth + Google OAuth ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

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
- [x] **Login flow END-TO-END verified** ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

### 1.2 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Dashboard Layout + Polish ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] `lib/config/navigation.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 6 groups, 11 menu items
- [x] `components/layout/Sidebar.tsx` collapsible
- [x] `components/layout/Topbar.tsx` user menu
- [x] `app/(dashboard)/layout.tsx` route group
- [x] Responsive (desktop fixed, mobile drawer)
- [x] Sidebar collapse persisted (localStorage)
- [x] User dropdown: Profile, Settings, Sign out
- [x] Build Verified

### 1.3 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Placeholder Pages + Shared Components ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

**Shared components:**
- [x] `components/shared/page-header.tsx`
- [x] `components/shared/empty-state.tsx`

**11 Placeholder pages:**
- [x] `/gantt`, `/tasks`, `/tracking`, `/baseline`, `/resources`, `/calculator`, `/hsd`, `/scurve`, `/lookahead`, `/evm`, `/settings`
- [x] Build sukses (20/20 static pages)

### 1.4 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Organization + Profile Settings ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

**Database:**
- [x] SQL trigger `handle_new_user()` auto-create profile
- [x] Split RLS policy `profiles` (own + org)
- [x] RLS INSERT `organizations`

**Server Actions:**
- [x] `lib/supabase/queries.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â getCurrentProfile, getCurrentOrganization
- [x] `lib/supabase/admin.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â admin client
- [x] `app/actions/organization.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â CRUD
- [x] `app/actions/profile.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â updateProfile

**Pages:**
- [x] `/onboarding` wizard
- [x] `/settings/profile` + `/settings/organization`
- [x] Settings tabs layout

### 1.5 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Deployment + E2E Test ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Cloudflare auto-deploy
- [x] Rename `middleware.ts` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ `proxy.ts` (fix Next.js 16 warning)
- [x] Error boundary (`app/error.tsx`) + 404 (`app/not-found.tsx`)
- [x] Loading skeleton
- [x] Replace Base UI Sheet ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ native drawer (fix #31)
- [x] Replace Base UI DropdownMenu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ native HTML
- [x] Disable prefetch sidebar (fix 503 Cloudflare edge)
- [x] E2E test: login ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ dashboard ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ settings ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ sign out ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

### 1.6 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Deployment Production ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Deploy Cloudflare Workers (bukan Pages)
- [ ] Custom domain ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â OPSIONAL, ditunda
- [x] Test auth flow E2E

**ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ Deliverable:** Login/logout, layout dashboard, deploy production. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

---

## ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ FASE 2 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Task Management Core ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ COMPLETE

**Target:** 3 minggu
**Aktual:** 1 hari (2026-10-02)

### 2.1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Data Migration (Sheets ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Supabase) ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Create default project `DJS-2026`
- [x] Export Tasks tab sebagai TSV
- [x] `scripts/import-tasks.mjs`
- [x] Handle Indonesian format (`54450000,00`, `337.482.700.000`)
- [x] **51 tasks** imported (0 failed)
- [x] WBS hierarchy preserved

**Evidence:** Supabase table `tasks` = 51 rows

### 2.2 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Task Sheet View ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] `lib/supabase/project.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â `getCurrentProject()`
- [x] `lib/supabase/tasks.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â `getTasksByProject()`
- [x] `components/tasks/TaskSheet.tsx` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â TanStack Table **v8.21.3** (downgrade dari v9 alpha)
- [x] Kolom: ID, WBS, Name, DUR, START, FINISH, %, PRI, ASSIGNEE, COST
- [x] Sorting + global search
- [x] WBS indent (outline_level ÃƒÆ’Ã¢â‚¬â€ 16px)
- [x] Summary/critical row styling
- [x] Priority badges + progress bar
- [x] 51 tasks render sempurna ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

### 2.3 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â CRUD Tasks ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] `app/actions/tasks.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â create/update/delete/updateProgress
- [x] `components/tasks/TaskFormDialog.tsx` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 11 fields
- [x] `components/tasks/DeleteConfirmDialog.tsx`
- [x] Duplicate key handling + WBS trailing-dot sanitize
- [x] E2E test: create "T100" ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ delete ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

### 2.4 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â WBS Hierarchy ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] `lib/tasks-hierarchy.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â getVisibleTasks, hasChildren, countDescendants
- [x] Chevron ÃƒÂ¢Ã¢â‚¬â€œÃ‚Â¼/ÃƒÂ¢Ã¢â‚¬â€œÃ‚Â¶ toggle collapse
- [x] Toolbar Collapse All + Expand All
- [x] Persist di localStorage
- [x] Counter + info bar
- [x] Test verified

### 2.5 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Real-time Sync ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Enable Realtime di Supabase
- [x] `hooks/useRealtimeTasks.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â auto-reconnect exponential backoff
- [x] Live indicator (`ÃƒÂ¢Ã¢â‚¬â€Ã‚Â LIVE` / `ÃƒÂ¢Ã¢â‚¬â€Ã¢â‚¬Â¹ OFFLINE`)
- [x] Debounced refresh (300ms)
- [x] Toast info saat perubahan dari user lain
- [x] Skip toast kalau sendiri yang trigger
- [x] Multi-browser test verified ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

### 2.6 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Import/Export CSV ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Export tasks ke CSV/XLSX/TSV (`ExportMenu.tsx`)
- [x] Import dari CSV upload (`ImportDialog.tsx` + `bulkImportTasks`)
- [x] Validate + preview sebelum import
- [x] Round-trip test verified ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

**ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ Deliverable:** Task Sheet + CRUD + WBS + Realtime + Import/Export. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

---

## ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ FASE 3 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â CPM Scheduler ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 2 hari (2026-10-02 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ 2026-10-03)
**Goal:** Backend CPM yang hitung ES/EF/LS/LF/Slack/Critical.

### 3.1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Port Logic ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Port `scheduler.gs` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ `lib/cpm/scheduler.ts`
- [x] Type definitions (`lib/cpm/types.ts`)
- [x] Handle 7 constraint types (ASAP, MSO, MFO, SNET, SNLT, FNET, FNLT)

### 3.2 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Unit Tests ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] **17 unit tests passing** dengan Vitest
- [x] Test forward pass, backward pass, constraint handling
- [x] Test cycle detection, error handling, critical path

### 3.3 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Integration ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Recalculate schedule via Server Action
- [x] Auto-trigger saat task CRUD
- [x] Manual trigger dari UI

### 3.4 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Verification ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Import 51 tasks dari GAS
- [x] Hasil konsisten (unit tests passed)

**ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ Deliverable:** CPM backend full functional. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

---

## ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ FASE 4 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Gantt Chart ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 1 hari (2026-10-03)

### 4.1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Library Selection ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Custom implementation (React + Tailwind + SVG) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â tidak pakai library

### 4.2 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Rendering ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Timeline header (3 zoom: Hari/Minggu/Bulan)
- [x] Task bar warna (summary/normal/critical/milestone)
- [x] Today line (merah vertikal)
- [x] Progress bar overlay

### 4.3 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Interactivity ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Click to select + detail panel
- [x] Auto-scroll ke today
- [x] Zoom toggle
- [~] Drag-drop ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â **ditunda**

### 4.4 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Dependencies ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] SVG overlay dependency lines (FS)
- [x] Arrow markers + elbow routing
- [~] SS, FF, SF ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â **ditunda**

### 4.5 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Performance ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Memoization, < 1s untuk 51 task

**ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ Deliverable:** Gantt Chart interactive. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

---

## ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ FASE 5 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â AHSP & Calculator (SE 47/2026) ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 2 hari (2026-10-02 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ 2026-10-03)
**Goal:** Calculator + HSD + Compliance SE DJBK 47/2026.

### 5.a ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â UI Import CSV Dialog (F1) ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] `components/ahsp/AHSPImportDialog.tsx`
- [x] Upload CSV via xlsx parser
- [x] Validasi kolom (ahsp_code, description, unit, component_type, hsd_code, coefficient)
- [x] Preview grouped AHSP + komponen
- [x] Toast sukses/gagal

### 5.b ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Parse Excel ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ CSV ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Import ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] `scripts/xlsx-to-csv.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â konverter Excel ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ CSV
- [x] Parse `AHSP_SDA_2026_SE47_LENGKAP.xlsx` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ CSV (1042 baris)
- [x] **Batch import** (785 query ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ 10 query, 3 menit ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ 10 detik)
- [x] **125 AHSP** + **660 komponen** ter-import

### 5.c ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Coverage & Cleanup ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] 507 AHSP total di CSV (125 dengan komponen, 382 kosong)
- [x] Cleanup konflik HSD (U1 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ L.01, M1 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ M.05.a, A1 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ E.11.a)
- [x] Fix `is_normative` distribusi (79 A.1 Normatif, 17 A.2, 30 A.3 Informatif)

### 5.d ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Seed HSD ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Seed 89 HSD placeholder + 21 existing = **110 kode HSD**
- [x] Harga estimasi nasional PUPR 2025/2026
- [x] Rename `(placeholder)` di names

### 5.e ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â P0 Compliance ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- **P0-1:** Guard `is_normative` di `addAHSPComponent`, `updateAHSPComponent`, `removeAHSPComponent` ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦
- **P0-2:** Badge "Tidak Patuh" kalau overhead > 15% / SMKK > 5% ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

### 5.f ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Working Copy Architecture ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] `parent_ahsp_id`, `working_owner_id`, `regulation_version`, `is_master`
- [x] `duplicateAHSP()`, `deleteWorkingAHSP()`, `listMasterAHSP()`, `listWorkingAHSP()`
- [x] UI tab Master/Working + tombol Duplikat + filter proyek

**ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ Deliverable:** AHSP system lengkap sesuai SE 47/2026. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

---

## ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ FASE 6 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Reports + Multi-Project + Access Control ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 2 hari (2026-10-02 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ 2026-10-03)

### 6.1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Reports ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] S-Curve (Chart.js)
- [x] Resource Graph + Histogram
- [x] EVM Dashboard (SPI, CPI, EAC, VAC)
- [x] Tracking Table + Tracking Gantt
- [x] Lookahead 1-week view
- [x] Cost Table + Variance Table
- [x] Export PDF (jsPDF) + Excel (ExcelJS)
- [x] Print layout (`@media print`)

### 6.2 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Multi-Project Extended Fields ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Extend `projects` table: lokasi, contract_number, contract_date, sppmk_date, contract_value, owner_name, owner_address, company_name, company_address, company_phone, company_email, company_logo_url, notes
- [x] `components/settings/ProjectForm.tsx` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â full form dengan sections
- [x] Pages: `/settings/projects`, `/settings/projects/new`, `/settings/projects/[id]`

### 6.3 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Access Control ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Table `project_members` + auto-assign creator as owner
- [x] `lib/auth/project-access.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â `assertProjectAccess()`, `listUserProjectIds()`
- [x] Guard di semua server actions
- [x] Role: `owner` / `member` / `viewer`

### 6.4 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Sidebar Menu ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Tambah menu "Projects" di section Configuration
- [x] `lib/config/navigation.ts` updated

**ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ Deliverable:** Reports + Multi-Project + Access Control. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

---

## ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ FASE 7 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Resource Explosion + HSD Override + Density ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ COMPLETE

**Target:** 2 minggu
**Aktual:** 1 hari (2026-10-03)
**Goal:** Auto-hitung kebutuhan resource + override per project.

### 7.a ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â HSD Reference + Override ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Table `project_hsd_overrides` (project_id, hsd_id, override_base_price, override_actual_price)
- [x] Table `master_unit_conversion` (14 default konversi)
- [x] Table `project_unit_conversion_overrides`
- [x] `lib/ahsp/project-hsd.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â `getProjectHSDBook()`, `getProjectUnitConversions()`, `convertUnit()`

### 7.b ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Resource Explosion Engine ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Table `task_resources` (task_id, hsd_id, coefficient, volume, total_native, total_normalized, dll)
- [x] Extend `tasks`: `ahsp_id`, `volume`, `volume_unit`, `resource_exploded_at`
- [x] `lib/ahsp/resource-explosion.ts` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â `explodeTaskResources()`, `rollupProjectResources()`, `explodeAllProjectTasks()`
- [x] Auto-convert satuan (JamÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢OH, kgÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢mÃƒâ€šÃ‚Â³ dengan density per project)

### 7.c ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Task AHSP + Volume Integration ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Section "AHSP & Volume" di `TaskFormDialog.tsx`
- [x] Kolom AHSP + VOL di `TaskSheet.tsx`
- [x] Tombol ÃƒÂ°Ã…Â¸Ã¢â‚¬Å“Ã‚Â¦ Resource dialog
- [x] `components/tasks/TaskResourcesDialog.tsx`

### 7.c.1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Recalc Resource Button ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Batch explode semua task di project (1 tombol)
- [x] Toolbar TaskSheet

### 7.d ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â HSD Book UI per Project ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Halaman `/settings/projects/[id]/hsd`
- [x] `components/settings/ProjectHSDBook.tsx` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 3 tab (Upah/Bahan/Alat)
- [x] Inline edit + badge OVR + tombol Reset
- [x] Export CSV

### 7.e ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Resource Sheet Rollup ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Halaman `/resources`
- [x] `components/resources/ResourceSheetClient.tsx`
- [x] Stat cards (Upah/Bahan/Alat)
- [x] Filter tabs + Export CSV
- [x] `getProjectResourceRollup()` server action

### 7.f ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Density Config UI per Project ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- [x] Halaman `/settings/projects/[id]/units`
- [x] `components/settings/ProjectDensityConfig.tsx`
- [x] Edit factor + label density + badge OVR
- [x] Isolasi antar project terbukti ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

**ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ Deliverable:** Resource explosion + override system lengkap. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

---

## ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ FASE 8 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Backlog ÃƒÂ°Ã…Â¸Ã…Â¸Ã‚Â¡ IN PROGRESS (54% ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 7/13 DONE)

**Status:** ÃƒÂ°Ã…Â¸Ã…Â¸Ã‚Â¡ IN PROGRESS (7/13 done ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 8.a, 8.b partial, 8.c, 8.d, 8.e, 8.g, 8.a-bonus)
**Prioritas:** Data completeness + fitur medium selesai. Berikutnya: 8.f, 8.b.2

### ÃƒÂ°Ã…Â¸Ã…Â¸Ã‚Â¢ Prioritas Tinggi (Quick Wins) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 5/5 DONE

#### 8.a ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Multi-User Invite Flow
**Effort:** 4ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“6 jam (aktual: ~8 jam dengan 10 bonus fitur)
- [x] Halaman `/settings/projects/[id]/members` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â list + tombol Invite
- [x] Generate invite token + expiry
- [x] Landing page `/invite/[token]` untuk auto-join
- [x] RLS policy di level DB (defense-in-depth)
- [x] Multi-tenant role hierarchy (owner/admin/member)
- [x] Approval flow (admin invite ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ pending ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ owner approve)
- [x] Owner settings UI: promote/demote/remove user
- [x] Role-aware sidebar + server-side guards
- [x] Project archive (archived_at/deleted_at) + audit log
- **Commits:** 4da4b5c, 7be9601, cc6450d, 58742a4, 05d0455, 85f8f7f, 1de7f19

**Value:** Kolaborasi tim actual ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â staff bisa join project via link ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

#### 8.b ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ÃƒÂ°Ã…Â¸Ã…Â¸Ã‚Â¡ PARTIAL ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Enrich HSD Names (78.8%)
**Effort:** 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“2 jam (aktual: ~4 jam dengan parser PDF)
- [x] Parser v4.2 (`parse_lampiran_iv_v5.py`) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 4903 rows dari PDF
- [x] Extract `hsd_description` + `hsd_unit` + `harga_satuan` + `jumlah_harga`
- [x] 211 unique HSD, coverage 1969/2498 rows (78.8%)
- [x] Formula OK 90.4%
- [x] Bug fixes: RE_AHSP anchor, To.X prefix, multi-line merge
- [ ] **8.b.2 PENDING:** Fetch Lampiran I untuk 89 missing HSD (top: M.77.d 93 rows, M.04.a.3 60, M.52.d 59, M.73.a 30)
- **Commits:** e084add, 9fd304c

**Value:** Data lebih informatif ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â nama jelas, bukan kode only ÃƒÂ°Ã…Â¸Ã…Â¸Ã‚Â¡ (target 95%)

#### 8.c ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Import 382 AHSP Kosong
**Effort:** 1 jam (aktual: ~4 jam termasuk patch dialog + test)
- [x] Migrasi 008: kolom `estimated` + `estimated_from` di `master_ahsp`
- [x] Patch `ImportAHSPRow` interface ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â tambah flag audit
- [x] Parser terima baris `INFORMATIONAL` (AHSP tanpa komponen)
- [x] Badge visual di preview: Verified / Est. / Tanpa Komponen
- [x] Toast breakdown: `verified_count` + `estimated_count`
- [x] Test passed subset 6 AHSP (4 verified + 2 estimated)
- [x] Full import v6: **508 AHSP Ãƒâ€šÃ‚Â· 2347 komponen Ãƒâ€šÃ‚Â· 317 verified Ãƒâ€šÃ‚Â· 191 estimated**
- [x] Upsert by `(org_id, ahsp_code)` ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â replace, bukan duplicate ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦
- [x] Komponen di-delete + re-insert (hindari orphan)
- **Commit:** 7066278

**Value:** Coverage 100% ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â semua AHSP tersedia ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

#### 8.d ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Chunk Error Auto-Reload
**Effort:** 30 min (aktual ~1.5 jam termasuk troubleshoot Cloudflare)
- [x] ~~Generate `version.json` di build time~~ (approach alternatif: chunk handler)
- [x] Patch `app/error.tsx` + add `app/global-error.tsx` (ChunkLoadError handler)
- [x] Cache-Control header `next.config.ts` (efektif untuk JS chunks)

**Value:** Deploy tanpa stale chunks ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â auto-reload otomatis saat chunk 404. Commit: `aebb28a`

#### 8.e ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Force Dynamic 5 Routes
**Effort:** 30 min
- [x] Tambah `export const dynamic = 'force-dynamic'` di:
  - `/baseline`, `/evm`, `/lookahead`, `/settings`, `/tracking`
  - `/evm` via `evm/layout.tsx` (Client Component ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â config di layout)
- [x] Verify tidak di-render static ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â build output semua `Ãƒâ€ Ã¢â‚¬â„¢` (Dynamic)
**Value:** Halaman dengan cookies render benar. Commit: `f76ba10`

#### 8.g ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ DONE ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Print/PDF RAB dengan Logo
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
- [x] **Bonus UI cleanup:** rename "Calculator AHSP" ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ "AHSP", hapus duplikasi header "Settings" + tabs, Topbar per-user (nama + initials dari `full_name`), sidebar "Settings" ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ "Profile"
- **Commits:** a14238a, 1c9c80b, 87e1e63

**Value:** Output PDF profesional dengan header perusahaan ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

### ÃƒÂ°Ã…Â¸Ã…Â¸Ã‚Â¡ Prioritas Sedang ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 0/3 DONE

#### 8.f ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Import RAB dari Excel
**Effort:** 3ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“4 jam
- [ ] Parser RAB lama ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Task + AHSP
- [ ] Auto-generate resources + assignment
- [ ] Preview + confirm dialog

**Value:** Migrasi data dari sistem lama lebih cepat

#### 8.h ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Simulator Head Loss Pompa (P3-1)
**Effort:** 6 jam
- [ ] 10 komponen perhitungan head loss
- [ ] Diagram + tabel input
- [ ] Report hasil

**Value:** Fitur engineering tingkat lanjut

#### 8.i ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Kalkulator Produktivitas Alat (P2-1)
**Effort:** 6 jam
- [ ] Rumus Q = (V Ãƒâ€šÃ‚Â· Fb Ãƒâ€šÃ‚Â· Fa Ãƒâ€šÃ‚Â· 60) / (Ts Ãƒâ€šÃ‚Â· Fv Ãƒâ€šÃ‚Â· Fk)
- [ ] Database alat + parameter
- [ ] Auto-generate AHSP A.3

**Value:** Generator AHSP alat otomatis

### ÃƒÂ°Ã…Â¸Ã¢â‚¬ÂÃ‚Â´ Prioritas Rendah ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 0/4 DONE

#### 8.j ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â UI Audit Log AHSP
**Effort:** 2 jam
- [ ] Halaman `/settings/audit/ahsp`
- [ ] Table `ahsp_audit_log` viewer
- [ ] Filter by date/user/action

#### 8.k ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Generator AHSP Baru (Duplikat A.3)
**Effort:** 8 jam
- [ ] Duplikat AHSP A.3 Informatif
- [ ] Sesuaikan jarak/faktor/parameter
- [ ] Wizard interaktif

#### 8.l ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Master Faktor Referensi (P1-1)
**Effort:** 2 jam
- [ ] Table `master_faktor_referensi`
- [ ] Seed 15 tabel faktor dari SE 47/2026 (A.1, A.5, A.6, A.10, A.12, A.17, A.24, 6.A.1, 6.A.4)
- [ ] UI viewer

#### 8.m ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â HSD Alat Otomatis (P1-3)
**Effort:** 4 jam
- [ ] Formula Tabel II.1 (Pasal 9)
- [ ] Auto-calculate HSD alat dari komponen (B, C, D, E, F, G)
- [ ] Integration dengan `hsd_alat_detail`

### ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â¯ Rencana Eksekusi Fase 8

**Rekomendasi urutan:**
1. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **8.d + 8.e** (DONE 2026-10-03) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Quick wins
2. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **8.a** (DONE 2026-10-03) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Multi-user invite
3. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **8.b partial + 8.c** (DONE 2026-10-04) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Data completeness
4. ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **8.g** (DONE 2026-10-04) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â PDF RAB dengan logo + UI cleanup
5. **8.f + 8.g** (5ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“6 jam) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Output profesional
6. **8.h + 8.i** (12 jam) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Fitur engineering lanjutan
7. **8.b.2** (1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“2 jam) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Fetch 89 missing HSD
8. **8.jÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“8.m** (16 jam) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Prioritas rendah

---

## ÃƒÂ°Ã…Â¸Ã¢â‚¬Å“Ã…â€™ Catatan Penting

### Perubahan dari Dokumen Lama

| Item | Lama | Baru |
|---|---|---|
| Stripe | Aktif | ÃƒÂ¢Ã‚ÂÃ…â€™ **Dihapus** (Free Multi-User) |
| Fase 5 | ÃƒÂ¢Ã…Â¡Ã‚Âª Not Started | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **DONE** |
| Fase 6 | ÃƒÂ¢Ã…Â¡Ã‚Âª Not Started | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **DONE** (Reports + Multi-Project) |
| Fase 7 | Polish & Launch | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **DONE** (Resource Explosion) |
| Fase 8 | Tidak ada | ÃƒÂ°Ã…Â¸Ã…Â¸Ã‚Â¡ **PENDING** (Backlog) |
| Total Fase | 0ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“7 | 0ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“**8** |

### Konvensi Penomoran

- **Fase 0ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“7** = Sudah selesai (100%)
- **Fase 8** = Backlog (semua item future)
- Sub-fase = `X.Y` (contoh: `5.a`, `5.b`) atau `X.Y.Z` (contoh: `7.c.1`)

### Update Log Format

Setiap update dokumen ini harus mencantumkan:
- **Tanggal** update
- **Fase/step** yang berubah
- **Status** dari ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ ke
- **Bukti** (commit hash, screenshot, test result)

---

**Last updated:** 2026-10-04
**Next milestone:** 8.f (Import RAB), 8.b.2 (Fetch missing HSD), atau 8.j (UI Audit Log)