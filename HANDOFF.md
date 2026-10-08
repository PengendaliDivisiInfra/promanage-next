# HANDOFF - ProManage

**Last updated: 2026-10-08 (Session 40E CLOSE - Portfolio Enterprise Enhancement + Snapshot Fix)**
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

Lanjut ProManage. Session 40C CLOSED - IPMR 5-Format (1+2+3+4+5) + Snapshot Freeze LIVE.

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

Last updated: 2026-10-08 (Session 40E CLOSE)