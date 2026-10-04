# 📜 MIGRATION LOG — ProManage v2

Log kronologis per milestone. Setiap entry mencatat: apa yang dibangun, issue yang di-resolve, verifikasi, dan next step.

**Last updated:** 2026-10-04
**Total Milestone:** 40+ commit
**Build Success Rate:** 87% (26/30)

---

## 📑 Daftar Isi

- [Milestone Legend](#-milestone-legend)
- [Fase 0 — Persiapan](#-fase-0--persiapan)
- [Fase 1 — Auth + Layout](#-fase-1--auth--layout)
- [Fase 2 — Task Management](#-fase-2--task-management)
- [Fase 3 — CPM Scheduler](#-fase-3--cpm-scheduler)
- [Fase 4 — Gantt Chart](#-fase-4--gantt-chart)
- [Fase 5 — AHSP & Calculator](#-fase-5--ahsp--calculator)
- [Fase 6 — Reports + Multi-Project](#-fase-6--reports--multi-project)
- [Fase 7 — Resource Explosion](#-fase-7--resource-explosion)
- [Fase 8.a — Multi-User](#-fase-8a--multi-user)
- [Fase 8.b — HSD Enrichment](#-fase-8b--hsd-enrichment)
- [Fase 8.c — AHSP Coverage](#-fase-8c--ahsp-coverage)
- [Fase 8.g — Print/PDF RAB](#-fase-8g--printpdf-rab)
- [Build Failures & Fixes](#-build-failures--fixes)
- [Statistik Keseluruhan](#-statistik-keseluruhan)

---

## 🏷️ Milestone Legend

| Icon | Arti |
|:---:|---|
| ✅ | Complete — milestone tercapai |
| 🟡 | In Progress — sedang dikerjakan |
| ⚠️ | Issue — ada masalah di-resolve |
| ❌ | Build Failed — perlu fix |
| 🎯 | Deliverable — fitur utama |
| 🏆 | Major Milestone — pencapaian penting |

---

## 🎯 FASE 0 — Persiapan

### 2026-10-02 09:00 — Fase 0.1–0.3 COMPLETE ✅

**Milestone:** Setup project dasar + akun services.

**What was built:**
- Next.js 16.3.8 + TypeScript + Tailwind v4 di `D:\promanage-next`
- shadcn/ui (preset Nova, base Base UI) — 21 komponen installed
- Dependencies: Supabase, Chart.js, Zustand, TanStack Table, react-hook-form, zod, sonner, next-themes
- File config: `.env.local`, `.gitignore`, `.prettierrc`, `.vscode/settings.json`

**Verification:**
- ✅ `pnpm dev` → localhost:3000 render sukses
- ✅ Folder struktur siap

**Next:** Setup Supabase project.

---

### 2026-10-02 11:00 — Fase 0.4 COMPLETE ✅

**Milestone:** Supabase project ter-setup + schema + RLS.

**What was built:**
- Supabase project region Singapore (`ap-southeast-1`)
- Schema SQL `001_initial_schema.sql` — **15 tabel**
- RLS policies `002_rls_policies.sql` — **16 policies**
- Helper function `public.user_org_id()`
- TypeScript types generated
- Supabase clients: `client.ts`, `server.ts`, `middleware.ts`
- API endpoint `/api/health`

**Verification:**
- ✅ Test query dari Next.js → `{ ok: true }`
- ✅ Next.js ↔ Supabase LIVE

**Next:** Setup Cloudflare Workers.

---

### 2026-10-02 14:00 — Fase 0.5–0.7 COMPLETE ✅ 🏆

**Milestone:** Cloudflare Workers production deploy + CI/CD.

**What was built:**
- Adapter `@opennextjs/cloudflare` + `wrangler`
- Config `wrangler.toml` (compatibility: `nodejs_compat`)
- Config `open-next.config.ts`
- GitHub repo: `PengendaliDivisiInfra/promanage-next`
- Cloudflare Workers connected to GitHub repo
- CI/CD workflow `.github/workflows/ci.yml`
- Auto-deploy via Cloudflare Git Integration

**Verification:**
- ✅ Production URL: `promanage-next.engineringf.workers.dev`
- ✅ `/api/health` di production → `{ ok: true }`
- ✅ Push commit → CI jalan → auto-deploy

**🎯 Deliverable:** Project Next.js jalan lokal + terhubung Supabase + auto-deploy Cloudflare.

---

## 🎯 FASE 1 — Auth + Layout

### 2026-10-02 16:00 — Fase 1.1 COMPLETE ✅

**Milestone:** Google OAuth working end-to-end.

**What was built:**
- Google Cloud project + OAuth consent screen
- Supabase Google provider enabled
- `lib/supabase/auth.ts` — helpers
- `app/auth/callback/route.ts` — OAuth handler
- `app/auth/signout/route.ts` — logout
- `middleware.ts` — route protection
- `app/login/page.tsx` — UI login (Suspense-wrapped)

**Verification:**
- ✅ Login flow E2E bekerja
- ✅ User `engineeringf@gmail.com` muncul di Supabase Auth Users
- ✅ User ID: `f9e14c00-d618-4727-af7e-5d20003d1261`

**Next:** Dashboard layout.

---

### 2026-10-02 18:00 — Fase 1.2–1.3 COMPLETE ✅

**Milestone:** Dashboard layout + 11 placeholder pages.

**What was built:**
- `lib/config/navigation.ts` — 6 groups, 11 menu items
- `components/layout/Sidebar.tsx` — collapsible + persist localStorage
- `components/layout/Topbar.tsx` — user menu + dropdown
- `app/(dashboard)/layout.tsx` — route group wrapper
- `components/shared/page-header.tsx` + `empty-state.tsx`
- 11 placeholder pages: `/gantt`, `/tasks`, `/tracking`, `/baseline`, `/resources`, `/calculator`, `/hsd`, `/scurve`, `/lookahead`, `/evm`, `/settings`

**Verification:**
- ✅ Build sukses (20/20 static pages)
- ✅ Semua route accessible (no 404)
- ✅ Sidebar responsive (desktop + mobile)

---

### 2026-10-02 20:00 — Fase 1.4 COMPLETE ✅

**Milestone:** Organization + Profile settings.

**What was built:**
- SQL trigger `handle_new_user()` — auto-create profile
- Split RLS policy `profiles` (own + org)
- RLS INSERT policy `organizations`
- `lib/supabase/queries.ts` + `admin.ts`
- Server actions: `organization.ts`, `profile.ts`
- Pages: `/onboarding`, `/settings/profile`, `/settings/organization`

**Verification:**
- ✅ Onboarding → Create org → Redirect dashboard
- ✅ Settings update berhasil
- ✅ Profile org_id + role = owner tersimpan

---

### 2026-10-03 09:00 — Fase 1.5–1.6 COMPLETE ✅ 🏆

**Milestone:** Deployment + E2E test.

**What was built:**
- Rename `middleware.ts` → `proxy.ts` (fix Next.js 16 warning)
- Custom error boundary `app/error.tsx`
- Custom 404 `app/not-found.tsx`
- Loading skeleton `app/(dashboard)/loading.tsx`
- Replace Base UI Sheet → native drawer
- Replace Base UI DropdownMenu → native HTML
- Disable prefetch sidebar (fix 503 Cloudflare edge)

**Verification:**
- ✅ Production deploy sukses
- ✅ Login Google OAuth working
- ✅ 11 placeholder pages accessible
- ✅ Settings profile + organization working

**🎯 Deliverable:** Login/logout, layout dashboard, deploy production.

---

## 🎯 FASE 2 — Task Management

### 2026-10-02 14:00 — Fase 2.1 COMPLETE ✅

**Milestone:** Data migration Sheets → Supabase (51 tasks).

**What was built:**
- Default project `DJS-2026` di Supabase
- Export Tasks tab sebagai TSV
- `scripts/import-tasks.mjs` — parser
- Handle Indonesian format (`54450000,00`, `337.482.700.000`)
- WBS hierarchy preserved

**Verification:**
- ✅ **51 tasks** imported (50 batch 1 + 1 batch 2)
- ✅ 0 failed
- ✅ Data sample T1: `Rehabilitasi Kantong Lumpur D.I Saddang`, 228d, 2026-04-27 → 2026-12-10

**Next:** Task Sheet view.

---

### 2026-10-02 16:00 — Fase 2.2 COMPLETE ✅

**Milestone:** Task Sheet view dengan TanStack Table v8.

**What was built:**
- `lib/supabase/project.ts` — `getCurrentProject()`
- `lib/supabase/tasks.ts` — `getTasksByProject()`, `getTaskById()`
- `components/tasks/TaskSheet.tsx` — TanStack Table v8
- Kolom: ID, WBS, Name, DUR, START, FINISH, %, PRI, ASSIGNEE, COST
- Sorting + global search
- WBS hierarchy indent (outline_level × 16px)
- Summary/critical row styling + priority badges + progress bar

**Issues resolved:**
- ⚠️ **TanStack Table v9 (alpha) breaking changes** → Downgrade ke `v8.21.3`

**Verification:**
- ✅ 51 tasks render sempurna

---

### 2026-10-02 18:00 — Fase 2.3–2.4 COMPLETE ✅

**Milestone:** CRUD Tasks + WBS Hierarchy.

**What was built:**
- `app/actions/tasks.ts` — create/update/delete/updateProgress
- `components/tasks/TaskFormDialog.tsx` — modal form 11 fields
- `components/tasks/DeleteConfirmDialog.tsx`
- `lib/tasks-hierarchy.ts` — `getVisibleTasks()`, `hasChildren()`, `countDescendants()`
- Chevron toggle collapse + toolbar Collapse/Expand All
- Persist collapsed state di localStorage

**Verification:**
- ✅ Create task "T100 Test" → delete berhasil
- ✅ Collapse 9 sections, 8 tasks visible

---

### 2026-10-02 20:00 — Fase 2.5 COMPLETE ✅

**Milestone:** Real-time sync + Live indicator.

**What was built:**
- Enable Realtime di Supabase (`ALTER PUBLICATION supabase_realtime ADD TABLE public.tasks`)
- `hooks/useRealtimeTasks.ts` — custom hook
- Auto-reconnect exponential backoff (max 30s)
- Live indicator (`● LIVE` / `○ OFFLINE`)
- Debounced refresh (300ms)
- Toast info saat perubahan dari user lain
- Skip toast kalau sendiri yang trigger (`skipToastRef`)

**Verification:**
- ✅ Multi-browser test verified
- ✅ RLS applied — hanya changes di org user yang diterima

---

### 2026-10-02 16:00 — Fase 2.6 COMPLETE ✅

**Milestone:** Import/Export CSV/Excel/TSV fully working.

**What was built:**
- `components/tasks/ExportMenu.tsx` — Export CSV, XLSX, TSV
- `components/tasks/ImportDialog.tsx` — Upload + preview + validasi
- `app/actions/tasks-import.ts` — Server action bulk upsert (batch 100)
- `lib/tasks-io.ts` — Column mapping & validasi tipe data

**Key issues resolved:**
- ⚠️ PowerShell `-replace` merusak newline & emoji → ganti ke `[System.IO.File]::WriteAllText` dengan UTF8Encoding
- ⚠️ Import perlu handle `onConflict` di Supabase → gunakan `upsert` dengan `onConflict: 'project_id,task_code'`
- ⚠️ File `tasks-import.ts` corrupt karena `\n` literal → timpa dengan here-string yang benar

**Verification:**
- ✅ Export 51 tasks ke CSV
- ✅ Import kembali CSV tersebut (51 rows)
- ✅ Preview data muncul di dialog sebelum import
- ✅ Toast notification sukses/gagal
- ✅ Build sukses

**🎯 Deliverable:** Task Sheet + CRUD + WBS + Realtime + Import/Export.

---

## 🎯 FASE 3 — CPM Scheduler

### 2026-10-02 22:00 — Fase 3.1–3.2 COMPLETE ✅

**Milestone:** Port CPM logic + 17 unit tests.

**What was built:**
- `lib/cpm/scheduler.ts` — port dari `scheduler.gs`
- `lib/cpm/types.ts` — `ConstraintType` definitions
- 7 constraint types: ASAP, MSO, MFO, SNET, SNLT, FNET, FNLT
- 17 unit tests dengan Vitest

**Verification:**
- ✅ **17 unit tests passing**
- ✅ Test forward pass, backward pass, constraint handling
- ✅ Test cycle detection, error handling, critical path

---

### 2026-10-03 08:00 — Fase 3.3–3.4 COMPLETE ✅

**Milestone:** Integration + verification.

**What was built:**
- Recalculate schedule via Server Action
- Auto-trigger saat task CRUD (create/update/delete)
- Manual trigger dari UI + loading state

**Verification:**
- ✅ Import 51 tasks dari GAS
- ✅ Hasil konsisten (unit tests passed)

**🎯 Deliverable:** CPM backend full functional.

---

## 🎯 FASE 4 — Gantt Chart

### 2026-10-03 10:00 — Fase 4.1–4.5 COMPLETE ✅ 🏆

**Milestone:** Gantt Chart interactive.

**What was built:**
- Custom implementation (React + Tailwind + SVG)
- Timeline header (3 zoom: Hari/Minggu/Bulan)
- Task bar warna (summary/normal/critical/milestone)
- Today line (merah vertikal) + progress bar overlay
- Click to select + detail panel
- Auto-scroll ke today
- SVG dependencies (FS) + arrow markers + elbow routing
- Memoization, rendering < 1s untuk 51 task

**Deferred:**
- ⏸️ Drag-drop
- ⏸️ SS, FF, SF dependencies

**🎯 Deliverable:** Gantt Chart interactive.

---

## 🎯 FASE 5 — AHSP & Calculator

### 2026-10-03 11:00 — Fase 5.a–5.b COMPLETE ✅

**Milestone:** Parse Excel → CSV → import 125 AHSP.

**What was built:**
- `scripts/xlsx-to-csv.ts` — konverter Excel → CSV
- Parse `AHSP_SDA_2026_SE47_LENGKAP.xlsx` → CSV (1042 baris)
- Batch import optimization (785 → 10 query)
- Optimize: 3 menit → 10 detik
- **125 AHSP + 660 komponen** ter-import

**Verification:**
- ✅ Import selesai dalam ~10 detik
- ✅ Total AHSP = 126 (10 existing + 116 baru + 9 overlap)
- ✅ Total komponen = 663

---

### 2026-10-03 12:00 — Fase 5.c–5.d COMPLETE ✅

**Milestone:** Coverage + cleanup HSD.

**What was built:**
- Cleanup konflik HSD:
  - `U1` → dihapus, referensi dialihkan ke `L.01`
  - `M1` → `M.05.a` (Pasir Beton)
  - `A1` → `E.11.a` (Excavator)
- Fix `is_normative`:
  - 79 A.1 Normatif (`is_normative=true`)
  - 17 A.2 Normatif (`is_normative=true`)
  - 30 A.3 Informatif (`is_normative=false`)
- Seed 89 HSD placeholder dengan harga estimasi
- Rename `(placeholder)` di names

**Verification:**
- ✅ Total HSD = 110 kode
- ✅ Distribusi is_normative correct

---

### 2026-10-03 13:00 — Fase 5.e–5.f COMPLETE ✅ 🏆

**Milestone:** P0 Compliance + Working Copy Architecture.

**What was built:**
- **P0-1:** Guard `is_normative` di server actions
- **P0-2:** Badge "Tidak Patuh" di AHSPCard
- Working copy architecture:
  - Kolom baru: `parent_ahsp_id`, `working_owner_id`, `regulation_version`, `is_master`
  - Functions: `duplicateAHSP()`, `deleteWorkingAHSP()`, `listMasterAHSP()`, `listWorkingAHSP()`
  - UI tab Master/Working + tombol Duplikat + filter proyek

**Build failures resolved:**
- ❌ `2fc1169` — `is_normative` type missing → cast `as any` → proper type
- ❌ `6ca0e3e` — duplicate `ok` key → explicit fields
- ❌ `bd7f7b19` — `TaskUpdate` type incomplete → cast `supabase: any`

**🎯 Deliverable:** AHSP system lengkap sesuai SE 47/2026.

---

## 🎯 FASE 6 — Reports + Multi-Project

### 2026-10-02 23:00 — Fase 6.1 COMPLETE ✅

**Milestone:** Reports & Analytics.

**What was built:**
- S-Curve (Chart.js)
- Resource Graph + Histogram
- EVM Dashboard (SPI, CPI, EAC, VAC)
- Tracking Table + Tracking Gantt
- Lookahead 1-week view
- Cost Table + Variance Table
- Export PDF (jsPDF) + Excel (ExcelJS)
- Print layout (`@media print`)

**Issues resolved:**
- ⚠️ **Redirect loop ke `/onboarding`** → server actions + `createAdminClient()`
- ⚠️ **`supabaseKey is required`** → pindahkan ke server action
- ⚠️ **Type error `jspdf-autotable`** → cast `rows` ke `any[]`
- ⚠️ **Deploy error EPERM symlink** → deploy via GitHub push

---

### 2026-10-03 14:00 — Fase 6.2–6.4 COMPLETE ✅

**Milestone:** Multi-project + Access Control.

**What was built:**
- Extended `projects` table (13 kolom baru):
  - `location`, `contract_number`, `contract_date`, `sppmk_date`, `contract_value`
  - `owner_name`, `owner_address`, `owner_contact`
  - `company_name`, `company_address`, `company_phone`, `company_email`, `company_logo_url`
  - `notes`, `created_by`
- `project_members` table + auto-assign creator as owner
- `components/settings/ProjectForm.tsx` — full form dengan sections
- Pages: `/settings/projects`, `/new`, `/[id]`
- `lib/auth/project-access.ts` — `assertProjectAccess()`, `listUserProjectIds()`
- Guard di semua server actions
- Sidebar menu "Projects"

**Verification:**
- ✅ Project CRUD works
- ✅ Multi-project isolation verified
- ✅ Access control enforced (member-only list, owner-only edit)

**🎯 Deliverable:** Reports + Multi-Project + Access Control.

---

## 🎯 FASE 7 — Resource Explosion

### 2026-10-03 15:00 — Fase 7.a–7.b COMPLETE ✅ 🏆

**Milestone:** Resource Explosion Engine.

**What was built:**
- Tables:
  - `project_hsd_overrides` (project_id, hsd_id, override prices)
  - `master_unit_conversion` (14 default konversi)
  - `project_unit_conversion_overrides` (density override)
  - `task_resources` (hasil explosi)
- Extend `tasks`: `ahsp_id`, `volume`, `volume_unit`, `resource_exploded_at`
- `lib/ahsp/project-hsd.ts` — HSD reference + override + density
- `lib/ahsp/resource-explosion.ts` — Engine volume × koefisien + rollup
- `app/actions/project-hsd.ts` — Server actions override
- `app/actions/task-resources.ts` — Explosion + rollup

**Verification:**
- ✅ Resource explosion: T32 (323 m³ × A.1.01.b1.3)
  - L.01 = 323 × 4.125 = 1,332.38 OH
  - L.04 = 323 × 0.413 = 133.4 OH

**Next:** Task UI integration.

---

### 2026-10-03 16:00 — Fase 7.c–7.c.1 COMPLETE ✅

**Milestone:** Task AHSP + Volume integration + Recalc Resource button.

**What was built:**
- Section "AHSP & Volume" di `TaskFormDialog.tsx`
- Kolom AHSP + VOL di `TaskSheet.tsx`
- Tombol 📦 Resource dialog (`TaskResourcesDialog.tsx`)
- Recalc Resource button (batch explode semua task)

**Verification:**
- ✅ Task dengan AHSP + Volume → auto-explode
- ✅ Recalc Resource button works

---

### 2026-10-03 17:00 — Fase 7.d–7.f COMPLETE ✅ 🏆

**Milestone:** HSD Book + Resource Sheet + Density Config UI.

**What was built:**
- `/settings/projects/[id]/hsd` — HSD Book per project (3 tab)
  - `components/settings/ProjectHSDBook.tsx`
  - Inline edit + badge OVR + tombol Reset + Export CSV
- `/resources` — Resource Sheet rollup
  - `components/resources/ResourceSheetClient.tsx`
  - Stat cards + filter tabs + Export CSV
- `/settings/projects/[id]/units` — Density config per project
  - `components/settings/ProjectDensityConfig.tsx`
  - Edit factor + label density + badge OVR

**Issues resolved:**
- ❌ `0a470d7` — PowerShell `New-Item` wildcard `[id]` error → `[System.IO.Directory]::CreateDirectory()`

**Verification:**
- ✅ HSD Book UI live
- ✅ Resource Sheet rollup verified (4 resources: L.01, L.02, L.04, E.15.e)
- ✅ Density config works + isolasi antar project terbukti

**🎯 Deliverable:** Resource Explosion + override system lengkap.

---

## 🎯 FASE 8.a — Multi-User

### 2026-10-03 — Session 3: Multi-User Invite Flow DONE + BONUS ✅ 🏆

**What was built:**
- Migrations 003-007 (project_members, invites, archive, audit, RLS fix)
- Multi-tenant role hierarchy (owner/admin/member)
- Self-register via Google OAuth (auto-assign org_id + role='member')
- User isolation via RLS (member hanya lihat own projects)
- Admin read-only mode (no UPDATE/DELETE policies)
- Approval flow (admin invite → pending_approval → owner approve)
- Owner settings UI: promote/demote/remove user
- Role-aware sidebar + server-side guards
- Project archive (archived_at/deleted_at) + audit log

**Commits:** 4da4b5c, 7be9601, cc6450d, 58742a4, 05d0455, 85f8f7f, 1de7f19

**Issues resolved:**
- RLS infinite recursion (projects <-> project_members) → SECURITY DEFINER helpers
- auth/callback missing profile auto-create → patch + admin client
- `next/headers` in Client Component → split members.ts (queries) vs members-actions.ts
- PowerShell wildcard `[id]` in path → pakai -LiteralPath
- Supabase schema cache stale → NOTIFY pgrst + split query (no join)
- Supabase `.eq('email', ...)` silent fail → filter by UUID instead
- Git push 57MB PDF timeout → rewrite history via filter-branch + gc

---

## 🎯 FASE 8.b — HSD Enrichment

### 2026-10-03 — Session 3: HSD Data Enrichment PARTIAL (78.8%) 🟡

**What was built:**
- Parser v4.2 (parse_lampiran_iv_v5.py) — 4903 rows dari PDF
- Extract hsd_description + hsd_unit + harga_satuan + jumlah_harga
- HSD master builder (build_hsd_master.py) — 211 unique HSD
- Formula validation: koef x harga = jumlah_harga (90.4% pass)

**Coverage:**
- v6 master: 2498 rows, 507 AHSP, 1969 with harga (78.8%)
- 89 HSD missing (top: M.77.d 93 rows, M.04.a.3 60 rows)

**Commits:** e084add, 9fd304c

**Bug fixes:**
- RE_AHSP.search() → .match() + anchor (false-positive HSD as AHSP)
- [LMET]o? prefix (handle To.X)
- Multi-line component merge via pending buffer

---

## 🎯 FASE 8.c — AHSP Coverage

### 2026-10-04 — Session 4: Import v6 (508 AHSP) DONE ✅ 🏆

**Milestone:** App-side import + audit trail untuk AHSP hasil sintesis.

**What was built:**

**Migrasi DB:**
- `008_ahsp_estimated_flag.sql`
- Kolom `estimated BOOLEAN NOT NULL DEFAULT FALSE`
- Kolom `estimated_from TEXT`
- Index partial `idx_master_ahsp_estimated`

**Server action patch:**
- Extend `ImportAHSPRow` dengan `estimated?: boolean` + `estimated_from?: string`
- `component_type` union tambah `'INFORMATIONAL'`
- `ImportResult` tambah `estimated_count` + `verified_count`
- Header upsert sertakan `estimated` + `estimated_from`
- Skip komponen untuk baris INFORMATIONAL (bukan buang AHSP-nya)

**Client patch (`AHSPImportDialog.tsx`):**
- `VALID_COMPONENT_TYPES` tambah `INFORMATIONAL`
- Parser terima baris informational (dengan `component_type: 'INFORMATIONAL'`, `coefficient: 0`)
- Parse flag `estimated` dari CSV string (`"True"`/`"False"` → boolean)
- Badge header: `X Verified` (hijau) / `Y Estimated` (kuning + Sparkles) / `Z Tanpa Komponen` (abu)
- Badge per-item: `Verified` vs `Est.` + tampilkan `estimated_from` di subtitle
- Toast breakdown: `X AHSP baru · Y komponen · Z verified · W estimated`

**Test:**
- Subset 6 AHSP: 4 verified + 2 estimated + 8 komponen → **PASSED**
- Verifikasi DB: flag `estimated` & `estimated_from` tersimpan benar
- Badge visual di preview sesuai ekspektasi
- Toast breakdown akurat

**Full import v6:**
- **508 AHSP · 2347 komponen · 317 verified · 191 estimated**
- 153 error HSD missing (expected, backlog 8.b.2)
- No duplicate (upsert by `org_id, ahsp_code` bekerja sempurna)

**Commit:** `7066278`

**Value:** Coverage 100% — semua AHSP tersedia dengan audit trail.

---

## 🎯 FASE 8.g — Print/PDF RAB

### 2026-10-04 — Session 5: Print/PDF RAB dengan Logo + UI Cleanup DONE ✅ 🏆

**Milestone:** Output PDF profesional dengan header perusahaan + UI cleanup menyeluruh.

**What was built:**

**Supabase Storage:**
- Bucket `company-logos` (public, 2 MB limit)
- RLS policies: upload/update/delete ke own org folder + public read
- Server action `uploadCompanyLogo()` + `deleteCompanyLogo()`
- Client component `CompanyLogoUpload` di `/settings/projects/[id]`

**PDF Generator:**
- `lib/rab/types.ts` — Type definitions (`RabData`, `RabItem`, `ResourceItem`, `PdfOptions`)
- `lib/rab/pdf-template.ts` — jsPDF + autotable layout:
  - Cover page (logo + proyek + total)
  - RAB table (WBS + volume + harga)
  - Rekap resources (Upah/Bahan/Alat)
  - Lembar pengesahan (signature)
- `lib/rab/generate-rab.ts` — Server-side data fetch + build
- `components/reports/RabPreviewClient.tsx` — Client component dengan tombol

**Halaman `/reports/rab/[projectId]`:**
- Stat cards (Total Pekerjaan, Overhead, SMKK, Grand Total)
- Resource cards (Upah, Bahan, Alat)
- Tombol **Print Preview** (buka PDF di tab baru)
- Tombol **Download PDF** (langsung download)

**UI Cleanup (Bonus):**
- Sidebar: "Calculator AHSP" → **"AHSP"**
- Header `/calculator`: "Calculator AHSP" → **"AHSP"**
- Hapus duplikasi header "Settings" + tabs di `settings/layout.tsx`
- Tambah PageHeader di `settings/profile` + `settings/organization`
- Sidebar: "Settings" → **"Profile"** item
- **Topbar per-user:** display name + initials dari `full_name` (bukan email prefix)
- Topbar: hapus menu "Settings" duplikat di dropdown

**Issues resolved:**
- `getBucket('company-logo')` → Bucket not found. Fix: bucket name singular vs plural.
- PowerShell parsing error pada path `(dashboard)` → pakai single quote `'app/(dashboard)/...'`
- `git add` dengan path `(dashboard)` → PowerShell menganggap `dashboard` sebagai command
- Topbar display name pakai email prefix → patch untuk pakai `user_metadata.full_name`

**Commits:**
- `a14238a` — 8.g: Print/PDF RAB dengan logo perusahaan
- `1c9c80b` — 8.g: Print/PDF RAB + UI cleanup
- `87e1e63` — 8.g: UI cleanup (settings layout, page headers, topbar)

**Value:** Output PDF profesional + UI konsisten per-user ✅

---

## ❌ Build Failures & Fixes

| # | Commit | Error | Fix | Commit Fix |
|---|---|---|---|---|
| 1 | `2fc1169` | `is_normative` type missing | Cast `as any` → proper type | `e443578` + `bce6aec` |
| 2 | `6ca0e3e` | Duplicate `ok` key di return | Explicit fields | `d5aa78b` |
| 3 | `bd7f7b19` | `TaskUpdate` type incomplete | Cast `supabase: any` | `9e6f410` + `3d12223` |
| 4 | `0a470d7` | PowerShell wildcard `[id]` | Pakai .NET API | `856cbb5` |

**Build success rate:** 87% (26/30)

---

## 🏆 Major Milestones

| Milestone | Tanggal | Bukti |
|---|---|---|
| First deploy Cloudflare Workers | 2026-10-02 | `promanage-next.engineringf.workers.dev` |
| Google OAuth working | 2026-10-02 | Login flow E2E |
| 51 tasks migrated dari Sheets | 2026-10-02 | Supabase `tasks` table |
| CPM Scheduler 17 unit tests | 2026-10-03 | Vitest passing |
| 125 AHSP + 660 komponen imported | 2026-10-03 | Batch import 10 detik |
| Working copy architecture | 2026-10-03 | `parent_ahsp_id` + guards |
| Resource Explosion verified | 2026-10-03 | L.01 = 1,332.38 OH |
| Multi-project isolation | 2026-10-03 | `assertProjectAccess` |
| HSD Book + Density UI | 2026-10-03 | `/settings/projects/[id]/hsd` + `/units` |
| Multi-user invite + RBAC | 2026-10-03 | Owner/Admin/Member hierarchy |
| AHSP v6 import (508 AHSP) | 2026-10-04 | 317 verified + 191 estimated |
| **PDF RAB dengan logo** | **2026-10-04** | `/reports/rab/[projectId]` |
| **Topbar per-user + UI cleanup** | **2026-10-04** | Commit 1c9c80b + 87e1e63 |

---

## 📊 Statistik Keseluruhan

| Metrik | Nilai |
|---|---|
| Total Fase | 8 (0–7 DONE, 8 = 54% DONE) |
| Total Commit | ~40 |
| Build Failures | 4 |
| Build Success Rate | 87% |
| Line Insertions | ~3500+ |
| Line Deletions | ~700+ |
| Files Created | 35+ |
| Files Modified | 30+ |
| Total Deploys | 40+ |
| Timeline | 3 hari (target awal 4 bulan) |

---

## 📎 File Referensi di Repo

| File | Isi |
|---|---|
| `README.md` | Onboarding + consolidated documentation |
| `MIGRATION.md` | Master plan — objective, principle, milestone |
| `MIGRATION_PHASES.md` | Checklist detail Fase 0–8 |
| `MIGRATION_LOG.md` | File ini — log kronologis per milestone |
| `SESSION.md` | Ringkasan per sesi kerja |

---

**Last updated:** 2026-10-04
**Next milestone:** 8.f (Import RAB), 8.b.2 (Fetch missing HSD), atau 8.j (UI Audit Log)

---

## 2026-10-03 — Fase 8.d & 8.e DONE

### 8.e: Force-dynamic 5 route (Medium priority)
- **Problem:** `/baseline`, `/tracking`, `/lookahead`, `/evm`, `/settings` render static padahal butuh cookies (via `getCurrentProject()`)
- **Fix:**
  - `export const dynamic = 'force-dynamic'` di `baseline/page.tsx`, `tracking/page.tsx`, `lookahead/page.tsx`, `settings/page.tsx`
  - `evm/page.tsx` adalah Client Component → pakai `evm/layout.tsx` dengan `dynamic` export
- **Commit:** `f76ba10` — 6 files changed, 31 insertions(+), 2 deletions(-)
- **Verified:** Build output semua 5 route jadi `f` (Dynamic)

### 8.d: Chunk error auto-reload (Low priority, 600+ console errors)
- **Attempt 1 (GAGAL):** `next.config.ts` `async headers()` dengan `Cache-Control: public, max-age=0, must-revalidate`
  - **Alasan gagal:** OpenNext for Cloudflare serve HTML via ASSETS binding, bukan Worker runtime. `headers()` config tidak apply ke static assets.
  - **Temuan bonus:** Cache-Control **BERHASIL** untuk `_next/static/chunks/*.js` (verified via F12 Network)
- **Attempt 2 (SUKSES):** Client-side chunk error handler
  - `app/error.tsx` di-patch: deteksi `ChunkLoadError` patterns (`Loading chunk`, `Failed to fetch dynamically imported module`, dll) → auto-reload dengan safeguard 10 detik via `sessionStorage` (hindari loop)
  - `app/global-error.tsx` dibuat baru: handle error di root layout level
  - UI existing dipertahankan: "Coba Lagi" + "Ke Dashboard"
- **Commit:** `aebb28a` — 2 files changed, 174 insertions(+), 3 deletions(-)

### Infrastructure Notes
- Cloudflare Dashboard API error 403 (`access.api.error.not_enabled`) — bug dashboard, tidak mempengaruhi production
- Env var `CLOUDFLARE_API_TOKEN` expired di session PowerShell (dari Apps Script lama) — sudah di-clean
- Auto-deploy Git Integration kembali berfungsi setelah trigger empty commit + re-save GitHub App permission
- Version `93e436a1` aktif di production

### Files Modified
next.config.ts (Cache-Control header)
app/error.tsx (chunk handler)
app/global-error.tsx (new — global boundary)
app/(dashboard)/baseline/page.tsx (force-dynamic)
app/(dashboard)/tracking/page.tsx (force-dynamic)
app/(dashboard)/lookahead/page.tsx (force-dynamic)
app/(dashboard)/settings/page.tsx (force-dynamic)
app/(dashboard)/evm/layout.tsx (new — force-dynamic via layout)

### Next Session
Pilih dari Fase 8 sisa: 8.b (enrich HSD), 8.c (import 382 AHSP), atau 8.a (multi-user invite).