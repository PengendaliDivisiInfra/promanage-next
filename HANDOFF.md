# HANDOFF - ProManage

**Last updated: 2026-10-09 (Session 40K - Task Sheet Spreadsheet + Harsat Override + Bug T5 Cost RAB OPEN)**
**Status: Vision 100% + Dashboard Premium + IPMR 5-Format + Snapshot Freeze + OBS Bulk-Assign + NDIA Portfolio + Enterprise Portfolio (EAC/VAC + Resource + Trend + Liquidity)**

---

## PRODUCTION STATUS

| Item | Value |
|------|-------|
| Production URL | https://promanage-next.engineringf.workers.dev |
| Fase 0-8 | 100 percent DONE |
| Vision 10 Layer | 100 percent |
| Dashboard Premium | LIVE |
| EVM PMI/ANSI-EIA-748 | COMPLIANT |
| IPMR Format 1 (WBS) | LIVE -- PDF + XLSX |
| IPMR Format 2 (OBS) | LIVE -- PDF + XLSX |
| IPMR Format 3 (Baseline Log) | LIVE -- PDF + XLSX + Hybrid SK/Adendum |
| IPMR Format 3 (Baseline Log) | LIVE -- PDF + XLSX + Hybrid SK/Adendum |
| IPMR Format 4 (Narrative) | LIVE -- PDF + XLSX + Mandatory Enforcement |
| Snapshot Freeze (ANSI-748) | LIVE -- Immutable monthly |
| IPMR Format 3 (Baseline Log) | LIVE -- PDF + XLSX + Hybrid SK/Adendum |
| IPMR Format 3 (Baseline Log) | LIVE -- PDF + XLSX + Hybrid SK/Adendum |
| IPMR Format 4 (Narrative) | LIVE -- PDF + XLSX + Mandatory Enforcement |
| Snapshot Freeze (ANSI-748) | LIVE -- Immutable monthly |
| IPMR Format 5 (Executive) | LIVE -- PDF + XLSX |
| Super Admin Console | Live |
| Global Master Data | 508 AHSP + 111 HSD + 10 Kategori SDA + 15 Faktor |
| Security | Multi-tenant isolated + super admin cross-tenant |
| Build | Sukses ~2 menit per deploy |
| Biaya | Rp 0 per bulan (Free Tier) |

---

## SESSION 40K — IN PROGRESS

Fokus: **Resource Graph Union + Task Sheet Spreadsheet Mode (Fase 1)**

### Commit Terkait

| Commit | Deskripsi |
|--------|-----------|
| `9cf4c4a` | feat(resource-graph): union AHSP (task_resources) + Manual (assignments) workload + badge MNL/AHS + gated capacity edit |
| `ea10692` | feat(task-sheet): inline edit (name/duration/priority/assignee) + column resize + sticky ID/WBS + keyboard nav (Fase 1) |
| `c01a844` | fix(task-sheet): apply name cell inline edit (patch 2c rerun, emoji-safe match) |
| `95437a0` | fix(editable-cells): Enter save langsung + savingRef guard + wrapper w-full (input expand) |

### Fitur Baru

**Resource Graph Union:**
- Union 2 sumber: `task_resources` (AHSP-driven, biru) + `assignments` (Manual, heatmap)
- Badge `MNL` / `AHS` di setiap row
- Filter baris kedua: `[Semua | Manual | AHSP]` (ungu)
- Gate edit capacity: hanya Manual (AHSP tidak overallocated)
- File: `lib/resources/workload.ts`, `components/resources/ResourceGraphView.tsx`

**Task Sheet Fase 1 (Spreadsheet Mode):**
- Inline edit per cell: **Name, Duration, Priority, Assignee**
- Keyboard: Klik 2x / Enter / F2 → edit; Enter save; Esc cancel
- Column resize: drag border header (TanStack `enableColumnResizing`)
- Sticky freeze pane: kolom **ID + WBS** tetap kiri saat scroll horizontal
- Saving guard: `savingRef` mencegah double-save
- Komponen baru: `components/tasks/editable-cells/{EditableTextCell, EditableNumberCell, EditableSelectCell}.tsx`

### Fase 2-4 Task Sheet Spreadsheet (Roadmap)

| Fase | Fitur | Estimasi |
|------|-------|----------|
| 2 | Copy-paste Excel (multi-cell TSV) + Formula bar (D1 — edit bar tanpa eval) | 2-3 jam |
| 3 | WBS merge cell + indent visual | 2-4 jam |
| 4 | Gantt spreadsheet mode (sync with Task Sheet) | 3-4 jam |

**Backlog D2** (Real formula engine `=SUM`, `=A1+B1`): proyek terpisah 2-4 minggu, butuh `hyperformula`.

### Backlog Prioritas

1. Backfill 89 missing HSD
2. Unit conversion seed (`total_normalized` NULL di 37 Upah + 15 Alat)
3. Monitoring (Sentry + Cloudflare Analytics)
4. Task Sheet Fase 2 (copy-paste Excel + Formula bar D1)

---
## SESSION 40J SUMMARY

Durasi: ~4 jam. Commits: 5.

Fokus: **Stabilisasi AHSP Working Copy + HSD Per-Project Isolation**.
Semua perubahan konsisten dengan constraint utama:
- AHSP Working Copy = per-project, tidak menyentuh Master AHSP
- HSD = master global read-only + override/scope per-project
- Edit di Project A TIDAK affect Project B atau Master

### Bug Fixed

1. **createAHSP insert is_master:true** (sebelumnya dialog "Buat AHSP Working Copy" mencemari Master AHSP)
   - Fix: `is_master: false`, `working_owner_id: user.id`, `project_id`, `project_label`, `version`, `volume`, `volume_unit`
   - File: `app/actions/ahsp.ts` -> `createAHSP`
   - Commit: `cb59abf`

2. **bulkDuplicateAHSP insert kolom `notes`** yang tidak ada di `ahsp_components`
   - Fix: remove `notes: c.notes` dari payload
   - File: `app/actions/ahsp.ts` -> `bulkDuplicateAHSP`
   - Commit: `cb59abf`

3. **Kategori SDA dropdown kosong** di dialog "+ Buat AHSP Baru"
   - Root cause: `calculator/page.tsx` tidak fetch `getKategoriSdaList()` + tidak pass prop `kategoriList`
   - Fix: tambah query ke `Promise.all` + pass prop ke `AHSPFormDialog`
   - Commit: `434c00c`

4. **`/settings/master-ahsp` masih tampilkan working copy** ("A.0. Test")
   - Root cause: query pakai `.is('parent_ahsp_id', null)` (filter salah)
   - Fix: ganti ke `.eq('is_master', true)`
   - File: `app/(dashboard)/settings/master-ahsp/page.tsx`
   - Commit: `434c00c`

5. **Badge MASTER tetap muncul** di working copy card
   - Root cause: `AHSPTabsSwitcher` render `<AHSPCard>` tanpa prop `mode="working"`, sehingga default `mode='master'`
   - Efek rantai: `isMaster=true` -> `isWorking=false` -> tombol Hapus tidak muncul
   - Fix: pass `mode="working"`
   - File: `components/ahsp/AHSPTabsSwitcher.tsx`
   - Commit: `434c00c`

6. **`deleteWorkingAHSP` return "AHSP tidak ditemukan"** untuk working copy global
   - Root cause: query pakai `.eq('org_id', orgId)`, padahal working copy dari global master punya `org_id=NULL`
   - Fix: hapus filter `org_id` + tambah ownership check (`working_owner_id` ATAU member project)
   - File: `app/actions/ahsp.ts` -> `deleteWorkingAHSP`
   - Commit: `434c00c`

7. **Dropdown Master HSD kosong** di dialog AHSP
   - Root cause: `calculator/page.tsx` filter `.eq('org_id', profile.org_id)`, sedangkan 111 Master HSD global punya `org_id=NULL`
   - Fix: `.or('org_id.is.null,org_id.eq.${profile.org_id}')`
   - Commit: `72b7cc4`

8. **Cross-project HSD leak** (CRITICAL)
   - Root cause: dropdown HSD tidak filter `project_id` -> manual HSD Project A muncul di Project B
   - Fix (2 layer):
     - Layer 1 (query): tambah `.or('is_project_specific.is.null,is_project_specific.eq.false,project_id.is.null,project_id.eq.${currentProjectEarly?.id || "NONE"}')`
     - Layer 2 (guard): `updateComponentPrice` cek `hsdFull.project_id === ahsp.project_id` sebelum update manual HSD
   - File: `app/(dashboard)/calculator/page.tsx`, `app/actions/hsd.ts`
   - Commit: `48bd6da`

### Fitur Baru

**Edit Harga Komponen Inline** (`updateComponentPrice`)
- Manual HSD (is_project_specific=true) -> update row `master_hsd` yang di-scope ke project itu
- Shared HSD (dari Master global) -> upsert `project_hsd_overrides` (per-project, tidak sentuh master)
- UI: kolom Harga di `AHSPComponentsManager` sekarang punya tombol ✏️ -> inline input -> ✓/✗
- File: `app/actions/hsd.ts`, `components/ahsp/AHSPComponentsManager.tsx`
- Commit: `cfa4798`

### Isolasi Per-Project - Layer Guard Summary

| Layer | Guard | Lokasi |
|-------|-------|--------|
| Query dropdown | Filter `project_id` project aktif | calculator/page.tsx |
| List working copy | `.in('project_id', accessibleIds)` | listWorkingAHSP |
| Insert working copy | `project_id + is_master=false` | createWorkingAHSP |
| Insert manual HSD | `project_id + is_project_specific=true` | createWorkingAHSP |
| Update harga manual | `hsdFull.project_id === ahsp.project_id` | updateComponentPrice |
| Update harga shared | unique `(project_id, hsd_id)` | project_hsd_overrides |
| Master edit | owner + trigger | migration 011 |

### Commits Session 40J

1. `cb59abf` - fix(ahsp): createAHSP insert as working copy + remove notes from bulkDup
2. `434c00c` - fix(ahsp): kategori SDA dropdown + master filter + working mode + delete org_id NULL
3. `72b7cc4` - fix(hsd): dropdown include master_hsd.org_id NULL (global) + org-specific
4. `cfa4798` - feat(hsd): edit harga komponen inline + cleanup
5. `48bd6da` - fix(hsd): strict per-project isolation

### Verifikasi Production

- Build Cloudflare sukses (build #a641abdb, #292a7776)
- Test dialog "+ Buat AHSP Baru" -> kategori SDA 10 opsi tampil
- Test badge working copy -> `WORKING` (hijau) + tombol 🗑️ muncul
- Test `/settings/master-ahsp` -> hanya master, jumlah 508
- Test HSD dropdown -> 111 global + org-specific tampil
- Test cross-project -> manual HSD Project A TIDAK muncul di Project B

### Known Issues / Backlog

- 89 missing HSD masih belum di-backfill
- Sentry + Cloudflare Analytics belum aktif
- Sidebar menu link IPMR opsional (route sudah accessible)

### Next Session (40K)

1. Backfill 89 missing HSD (data)
2. Sidebar menu IPMR (UX)
3. Monitoring production (Sentry + Cloudflare Analytics)
4. User onboarding docs
5. (Opsional) Migrasi schema jika ingin strict "working copy tidak sentuh master_hsd sama sekali"
   - Butuh: `ahsp_components.hsd_id` nullable + kolom `manual_*`
   - Cost: rewrite insert path + semua read path
   - Trade-off: lebih strict vs risiko migrasi 508 AHSP + 1000+ components existing

---
## SESSION 39 SUMMARY

Durasi: ~15 jam. Commits: 17.

Fase 1 -- Dashboard Premium (Batch C):
1. HealthDonut, AchievementBar, CompactGantt, ActivityFeed, EvmTrendChart
2. Server actions: getProjectHealth, getTopTasks, getRecentActivity, getEvmTrend
3. Hybrid Scope Toggle (Semua Proyek / Proyek Aktif)
4. Fix server action exports (split type ke lib/dashboard/scope.ts)

Fase 2 -- EVM PMI/ANSI Compliance (v1-v12):
1. CPI validity guard (AC < 20% EV -> hidden)
2. SPI validity guard (PV < 5% BAC -> hidden)
3. Health grace period (Not Started untuk proyek baru)
4. pvRatioHealth + acRatioHealth guard
5. Query BAC properly (sum budget task, bukan max PV)
6. Kontradiksi SPI/CPI detection (SPI < 0.7 + CPI > 1.5)
7. CPI outlier threshold 1.5
8. Y-axis tight range (dynamic)
9. Last-point value label plugin (angka sinkron visual)
10. TS closure narrowing fixes (state object + as number cast)

---

## DASHBOARD PREMIUM

Komponen di components/dashboard/:
- HealthDonut.tsx -- Donut chart (Not Started / On Track / Behind / Critical)
- AchievementBar.tsx -- Progress bar RAB / RAP / Lap
- CompactGantt.tsx -- Mini timeline 8 task teratas
- ActivityFeed.tsx -- List aktivitas task terbaru
- EvmTrendChart.tsx -- Line chart SPI + CPI (dynamic Y + last-point label)
- ScopeToggle.tsx -- Toggle Semua Proyek / Proyek Aktif

Server actions di app/actions/dashboard.ts:
- getProjectHealth(projectIds)
- getTopTasks(projectIds, limit)
- getRecentActivity(projectIds, limit)
- getEvmTrend(projectIds, months)
- recordEvmSnapshot(projectIds)

Scope actions di app/actions/dashboard-scope.ts:
- getDashboardScope() : 'all' | 'current'
- setDashboardScope(scope)
Type di lib/dashboard/scope.ts (bukan server file).

---

## EVM COMPLIANCE (PMI-PMBOK + ANSI/EIA-748)

Guard Rules:
- SPI hide kalau PV < 5% BAC -> reason: early_stage
- CPI hide kalau AC < 20% EV -> reason: insufficient_actual_cost
- Health Not Started kalau: created < 30d + no activity,
  ATAU PV < 5% BAC, ATAU AC < 5% BAC,
  ATAU expected <= 10% + progress <= 5%
- CPI outlier threshold: > 1.5 atau < 0.33 -> flag warning
- Kontradiksi SPI < 0.7 + CPI > 1.5 -> banner merah

Y-axis:
- Tight range (dynamic dari data valid)
- Last-point value label plugin (angka sinkron visual)

Tabel baru: evm_snapshots (monthly EVM snapshot)
- project_id, month_key, ev, pv, ac, spi, cpi
- Upsert by recordEvmSnapshot() di dashboard page load
- Fallback graceful kalau table belum ada

---

## SUPER ADMIN

Super admin: engineringf@gmail.com

Fitur:
- Lihat dan akses SEMUA organisasi + project
- Edit master AHSP/HSD/Kategori SDA/Faktor
- Kelola user lintas org via /settings/super-admin
- Menu Super Admin Console di sidebar

Tambah super admin baru: /settings/super-admin -> tab Super Admins.

---

## INFRA

| Field | Value |
|-------|-------|
| Repo | github.com/PengendaliDivisiInfra/promanage-next |
| Working dir | D:\promanage-next |
| Supabase Project | zhcfpwkwbwarlzgqcsua |
| Region | ap-southeast-1 (Singapore) |
| Org ID utama | fbeeaae6-59f3-4187-a0be-2f4b5d1af800 |
| User ID super admin | f9e14c00-d618-4727-af7e-5d20003d1261 |

---

## 10 LAYER - SEMUA 100 PERCENT

1. Project Switcher (cookie: pm_current_project)
2. Task Sheet (3-cost RAB/RAP/LAP)
3. Gantt Chart (split view + arrows + export)
4. Resource Sheet (manual + drawer)
5. Assignment (export + summary)
6. Tracking (EVM + volume + daily target + weather)
7. Baseline (compare UI)
8. Lookahead (editable readiness)
9. Live RAB + RAP (3-Cost Override)
10. Resource Graph (heatmap + capacity)

Bonus: S-Curve Advanced, Daily Target, PDF RAB Logo,
Super Admin Console, Dashboard Premium + Hybrid Scope,
PMI/ANSI-EIA-748 Compliant EVM, IPMR Format 1/2/5.

---

## ATURAN DEPLOY

1. pnpm build (lokal, cek Compiled successfully)
2. git add -A + git commit + git push origin main
3. Tunggu Cloudflare auto-build 1-2 menit
4. JANGAN pakai pnpm run deploy di Windows (EPERM symlink)

---

## POLA EDIT FILE

Multi-line here-string:
- content = at-quote, baris isi, quote-at
- System.IO.File.WriteAllText dengan UTF8Encoding false

CATATAN PENTING: [System.IO.File]::WriteAllText memakai .NET CWD,
bukan PowerShell CWD. Selalu pakai JOIN-PATH dengan $ROOT absolute.

Path dengan bracket id atau (dashboard): pakai single quote atau LiteralPath.

Rules:
- Hindari Unicode di source code
- JSX escape < jadi ampersand-lt-semicolon
- Cast (supabase as any) untuk kolom baru
- Server action file ('use server'): HANYA boleh export async function
  -> Type/constant taruh di lib/ terpisah
- TS closure narrowing di forEach callback: pakai state object
  atau cast as number di return

---

## SESSION 40A SUMMARY (IPMR Format 1)

Durasi: ~3 jam. Commits: 5 (40A.1 - 40A.5).

Deliverable -- IPMR Format 1 (WBS Performance Report):
1. lib/ipmr/types.ts -- WbsPerformance types + guards
2. lib/ipmr/build-wbs-performance.ts -- data builder
3. app/(dashboard)/reports/ipmr/page.tsx -- picker proyek
4. app/(dashboard)/reports/ipmr/[projectId]/page.tsx -- detail + tabel WBS
5. lib/ipmr/pdf-wbs-performance.ts -- PDF (watermark + signature + 8 cards)
6. lib/ipmr/xlsx-wbs-performance.ts -- XLSX dengan formula live (ExcelJS)
7. components/reports/IpmrExportButtons.tsx

---

## SESSION 40B SUMMARY (IPMR Format 2 + Format 5) - CLOSE

Durasi: ~5 jam. Commits: 4 (docs, 40B server-side, README, 40B UI).

### Format 2 -- OBS / Functional Report

- supabase/migrations/033_obs_code.sql -- kolom obs_code + obs_name di tasks
- lib/ipmr/evm-utils.ts -- extract helper (classifySpi/Cpi/Health, computePv, monthKey)
- lib/ipmr/types-obs.ts + build-obs-report.ts -- rollup per obs_code (leaf-only)
- lib/ipmr/pdf-obs-report.ts + xlsx-obs-report.ts
- components/reports/ObsExportButtons.tsx
- app/(dashboard)/reports/ipmr/[projectId]/obs/page.tsx

### Format 5 -- Executive Forecasting Summary

- lib/ipmr/types-forecast.ts + build-executive-forecast.ts
- EAC variants: BAC/CPI (typical), AC+(BAC-EV) (atypical),
  AC+(BAC-EV)/(CPI x SPI) (composite)
- TCPI_BAC + TCPI_EAC
- Proyeksi 6 bulan ke depan (SPI/CPI-based burn rate) + snapshot historis
- app/actions/evm.ts -> getExecutiveForecasting(projectId)
- lib/ipmr/pdf-executive-forecast.ts + xlsx-executive-forecast.ts
- components/reports/ForecastExportButtons.tsx
- app/(dashboard)/reports/ipmr/[projectId]/forecast/page.tsx

### Navigation

- components/reports/IpmrTabs.tsx -- tab navigation F1/F2/F5
- app/(dashboard)/reports/ipmr/[projectId]/layout.tsx

### Key features

- OBS rollup: group leaf tasks by obs_code (UNASSIGNED kalau kosong)
- XLSX formula live untuk auditor (edit input -> auto re-kalkulasi)
- Watermark otomatis + PMI/ANSI guards reuse dari Format 1
- Multi-layer actual + forecast projection table

### Docs

- HANDOFF.md, MIGRATION.md, MIGRATION_PHASES.md, SESSION.md, README.md
  dirapikan (mojibake fixed, tanggal + AHSP diselaraskan)
- docs-archive/corrupted-20261008-161836/ -- arsip 3 file lama

---

## TASK BERIKUTNYA (Session 40C+)

1. Sidebar menu link untuk IPMR (opsional -- route sudah accessible)
2. Format 3 (Baseline Change Log) + Snapshot freeze
3. Format 4 (Narrative) + Report Builder UI
4. Custom domain (butuh beli domain dulu)
5. Fetch 89 missing HSD (backlog)
6. Monitoring production (Sentry + Cloudflare Analytics)
7. Backup strategy (Supabase auto-backup + export mingguan)
8. User onboarding docs

Kalau mau lanjut fitur non-IPMR:
- Multi-pompa comparison
- WhatsApp/email notification
- Mobile app (PWA)
- Advanced analytics
- Timeline Gantt full-page view

---

## CARA MULAI CHAT BARU

Copy-paste ini di chat baru:

Lanjut ProManage. Session 40K ACTIVE - Resource Graph Union + Task Sheet Fase 1 LIVE.

STATUS:
- Production: https://promanage-next.engineringf.workers.dev
- Fase 0-8: 100 percent DONE
- Vision 10 Layer: 100 percent
- Dashboard Premium + EVM PMI/ANSI: LIVE
- Super Admin Console: LIVE
- IPMR Format 1 (WBS): LIVE -- PDF + XLSX
- IPMR Format 2 (OBS): LIVE -- PDF + XLSX
- IPMR Format 5 (Executive): LIVE -- PDF + XLSX
- Global Master Data: 508 AHSP + 111 HSD + 10 Kategori SDA + 15 Faktor

TASK: (sebutkan)

Buka HANDOFF.md di root repo untuk detail.

---

Last updated: 2026-10-09 (Session 40K ACTIVE)