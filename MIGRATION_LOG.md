# MIGRATION LOG - ProManage v27 -> Next.js

**Last updated: 2026-10-08 (Session 40A CLOSE)**

> File ini mencatat milestone besar per sesi. Untuk log commit lengkap
> per commit, gunakan `git log --oneline` atau GitHub commit history.
> Versi lama (corrupted) diarsipkan di `docs-archive/`.

---

## Daftar Isi

- [Session 40B - IPMR Format 2 + 5 (in progress)](#session-40b)
- [Session 40A - IPMR Format 1](#session-40a)
- [Session 39 - Dashboard Premium + EVM Compliance](#session-39)
- [Session 12 - 3 Task Engineering](#session-12)
- [Session 1-11 & 13-38 - Migrasi awal](#session-1-11)

---

## Session 40B

**Tanggal:** 2026-10-08 (ongoing)
**Fokus:** IPMR Format 2 (OBS) + Format 5 (Executive Forecasting)

**Deliverable (DONE):**
- Migration 033: obs_code + obs_name di tasks
- lib/ipmr/evm-utils.ts
- lib/ipmr/types-obs.ts + build-obs-report.ts
- lib/ipmr/pdf-obs-report.ts + xlsx-obs-report.ts
- lib/ipmr/types-forecast.ts + build-executive-forecast.ts
- app/actions/evm.ts -> getExecutiveForecasting()
- components/reports/ObsExportButtons.tsx + IpmrTabs.tsx
- app/(dashboard)/reports/ipmr/[projectId]/layout.tsx + obs/page.tsx

**Pending:**
- Format 5 UI (forecast/page.tsx + PDF + XLSX + buttons)
- Sidebar menu link
- pnpm build + deploy

---

## Session 40A

**Tanggal:** 2026-10-08
**Fokus:** IPMR Format 1 (WBS Performance Report) - NDIA/ANSI/PBMOK

**Deliverable:**
- lib/ipmr/types.ts + build-wbs-performance.ts
- lib/ipmr/pdf-wbs-performance.ts + xlsx-wbs-performance.ts
- app/(dashboard)/reports/ipmr/ (picker + detail)
- components/reports/IpmrExportButtons.tsx

**Key features:**
- Watermark otomatis: DRAFT / APPROVED / UNVERIFIED_COST_DATA
- PMI/ANSI guards (SPI/CPI hidden rules)
- XLSX formula live (auditor bisa edit)
- Metadata sheet (NDIA/ANSI/PBMOK reference)

**Commits:** 40A.1 - 40A.5 (5 commits)

---

## Session 39

**Tanggal:** 2026-10-05/06
**Durasi:** ~15 jam
**Commits:** 17

**Fase 1 - Dashboard Premium:**
- HealthDonut, AchievementBar, CompactGantt, ActivityFeed, EvmTrendChart
- Server actions: getProjectHealth, getTopTasks, getRecentActivity, getEvmTrend
- Hybrid Scope Toggle

**Fase 2 - EVM PMI/ANSI Compliance (v1-v12):**
- CPI/SPI validity guards
- Health grace period
- Kontradiksi SPI/CPI detection
- CPI outlier threshold 1.5
- Tight Y-axis + last-point label plugin

---

## Session 12

**Tanggal:** 2026-10-05
**Fokus:** 3 task engineering (8.h, 8.i, 8.m)
**Commits:** 6
**Durasi:** ~8 jam

**Deliverable:**
- 8.m HSD Alat Otomatis (10 unit tests)
- 8.i Kalkulator Produktivitas Alat (15 unit tests)
- 8.h Simulator Head Loss Pompa (10 unit tests)

**Migrations:** 013a, 013b, 014, 015, 016, 017
**Files baru:** 23+

---

## Session 1-11 & 13-38

Migrasi awal (Fase 0-7 + sebagian Fase 8). Detail lengkap ada di
commit history GitHub:
git log --oneline | head -100

Milestone besar:
- First deploy Cloudflare Workers (2026-10-02)
- 51 tasks migrated dari Sheets
- CPM Scheduler 17 unit tests
- 508 AHSP imported (317 verified + 191 estimated)
- Working copy architecture
- Multi-project isolation
- PDF RAB dengan logo perusahaan
- Audit Log AHSP

---

## Rekonstruksi

File ini adalah versi clean dari MIGRATION_LOG.md yang corrupted.
File corrupted asli tersimpan di `docs-archive/corrupted-<timestamp>/`.
Untuk recovery per-commit, gunakan git history.