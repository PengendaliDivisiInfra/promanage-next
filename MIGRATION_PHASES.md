# MIGRATION_PHASES - Checklist Fase 0-8

**Last updated: 2026-10-09 (Session 40I CLOSE)**

> Catatan: File ini adalah versi ringkas. Dokumentasi corrupted dari
> versi sebelumnya diarsipkan di `docs-archive/`. Untuk status terkini,
> lihat `HANDOFF.md`. Untuk master plan, lihat `MIGRATION.md`.

**Total Fase:** 0 s.d. 8 = 100% DONE
**Bonus:** IPMR 5-Format (F1+F2+F3+F4+F5) + Snapshot Freeze = DONE (40A-40C)

---

## Legend

- [x] Done
- [ ] Not started
- [~] In progress
- [!] Blocked

---

## Fase 0 - Persiapan + CI/CD

- [x] Next.js 16.3.8 + TypeScript + Tailwind v4 + shadcn/ui
- [x] Supabase project (Singapore, 15 tabel, 16 RLS policies)
- [x] GitHub repo + Cloudflare Workers auto-deploy
- [x] CI/CD pipeline (GitHub Actions + Cloudflare Git Integration)
- [x] Sentry monitoring

---

## Fase 1 - Auth + Layout + Multi-Tenant

- [x] Google OAuth E2E
- [x] Sidebar + Topbar responsive
- [x] 11 placeholder pages
- [x] Organization + Profile settings
- [x] Onboarding flow

---

## Fase 2 - Task Management

- [x] 51 tasks migrated dari Google Sheets
- [x] TanStack Table v8
- [x] CRUD + Import/Export CSV/XLSX/TSV
- [x] WBS hierarchy + collapse
- [x] Realtime sync + toast

---

## Fase 3 - CPM Scheduler

- [x] Port dari scheduler.gs
- [x] 7 constraint types
- [x] Auto-trigger saat task CRUD
- [x] 17 unit tests passing

---

## Fase 4 - Gantt Chart

- [x] Custom implementation (React + SVG)
- [x] 3 zoom levels + today line
- [x] Dependencies (FS) + arrow markers

---

## Fase 5 - AHSP & Calculator (SE 47/2026)

- [x] 508 AHSP (317 verified + 191 estimated)
- [x] Batch import optimization (785 -> 10 query)
- [x] 111 kode HSD (L/M/E/To)
- [x] P0 Compliance: guard is_normative + badge "Tidak Patuh"
- [x] Working copy architecture
- [x] 10 kategori SDA

---

## Fase 6 - Reports + Multi-Project + Access Control

- [x] S-Curve, EVM, Lookahead
- [x] Export PDF/Excel
- [x] Extended project fields (kontrak, owner, logo)
- [x] Project CRUD UI + Sidebar menu
- [x] project_members + assertProjectAccess

---

## Fase 7 - Resource Explosion + HSD Override + Density

- [x] Resource Explosion Engine (volume x koefisien)
- [x] Auto-convert satuan (Jam->OH, kg->m3)
- [x] Project HSD Book UI (3 tab)
- [x] Density Config UI per project
- [x] Resource Sheet rollup + export CSV
- [x] Isolasi antar project verified

---

## Fase 8 - Backlog (13/13 DONE)

### Quick Wins
- [x] 8.d Cache busting
- [x] 8.e Fix static route
- [x] 8.b Enrich HSD names dari PUPR (PARTIAL 78.8%)
- [x] 8.c Import 382 AHSP kosong

### Medium
- [x] 8.a Multi-user invite flow
- [x] 8.g Print/PDF RAB dengan logo
- [x] 8.f Import RAB dari Excel
- [x] 8.j UI Audit Log AHSP
- [x] 8.l Master faktor referensi

### Large
- [x] 8.h Simulator Head Loss Pompa (10 tests)
- [x] 8.i Kalkulator produktivitas alat (15 tests)
- [x] 8.k Generator AHSP baru
- [x] 8.m HSD Alat Otomatis (10 tests)

---

## Session 40A - IPMR Format 1 (WBS Performance) - DONE

- [x] lib/ipmr/types.ts + build-wbs-performance.ts
- [x] lib/ipmr/pdf-wbs-performance.ts + xlsx-wbs-performance.ts
- [x] app/(dashboard)/reports/ipmr/ (picker + [projectId] detail)
- [x] components/reports/IpmrExportButtons.tsx
- [x] Watermark otomatis (DRAFT/APPROVED/UNVERIFIED_COST_DATA)
- [x] PMI/ANSI guards (SPI/CPI hide rules)
- [x] XLSX formula live
- [x] Compliant: NDIA / ANSI-EIA-748 / PMBOK 7th Ed.

---

## Session 40B - IPMR Format 2 (OBS) + Format 5 (Executive) - DONE

### Format 2 (OBS) - DONE
- [x] Migration 033: obs_code + obs_name di tasks
- [x] lib/ipmr/evm-utils.ts (extract helpers)
- [x] lib/ipmr/types-obs.ts + build-obs-report.ts
- [x] lib/ipmr/pdf-obs-report.ts + xlsx-obs-report.ts
- [x] components/reports/ObsExportButtons.tsx + IpmrTabs.tsx
- [x] app/(dashboard)/reports/ipmr/[projectId]/layout.tsx
- [x] app/(dashboard)/reports/ipmr/[projectId]/obs/page.tsx

### Format 5 (Executive Forecasting) - DONE
- [x] lib/ipmr/types-forecast.ts + build-executive-forecast.ts
- [x] getExecutiveForecasting() di app/actions/evm.ts
- [x] lib/ipmr/pdf-executive-forecast.ts + xlsx-executive-forecast.ts
- [x] components/reports/ForecastExportButtons.tsx
- [x] app/(dashboard)/reports/ipmr/[projectId]/forecast/page.tsx
- [x] Sidebar menu link (via URL untuk sekarang)
- [x] pnpm build + deploy (Build #a2130ba4 sukses)

---

## Session 40C+ (Planned)

- [ ] Format 3 (Baseline Change Log) + Snapshot freeze
- [ ] Format 4 (Narrative) + Report Builder UI
- [ ] Custom domain
- [ ] Fetch 89 missing HSD
- [ ] Monitoring production (Sentry + Cloudflare Analytics)
- [ ] Backup strategy (Supabase auto-backup + export mingguan)
- [ ] User onboarding docs

---

*Archived corrupted version: docs-archive/corrupted-<timestamp>/MIGRATION_PHASES.md*

---

## Update 2026-10-09 — Session 40J + 40K ACTIVE

### Phase Status

| Phase | Status | Notes |
|-------|--------|-------|
| Fase 0-8 | ✅ 100% | Production stable |
| Fase 7.a | ✅ | project_hsd_overrides |
| Fase 8.k.1 | ✅ | is_project_specific + RLS |
| IPMR 1-5 | ✅ | Live |
| **40J: AHSP Isolation** | ✅ | 7 layer guard, cross-project safe |
| **40K: Resource Union** | ✅ | task_resources + assignments |
| **40K: Task Sheet Fase 1** | ✅ | Inline edit + resize + sticky |
| 40K: Task Sheet Fase 2 | 🟡 Pending | Copy-paste Excel + Formula bar D1 |
| 40K: Task Sheet Fase 3 | ⚪ Backlog | WBS merge |
| 40K: Task Sheet Fase 4 | ⚪ Backlog | Gantt spreadsheet mode |
| D2: Real formula engine | ⚪ Separate | 2-4 minggu project |

### Schema Changes

**Tidak ada** — Session 40J/40K hanya menggunakan existing schema.

### Data Integrity Verifikasi

- Cross-project HSD leak: **FIXED** (dropdown + guard)
- Working copy isolation: **VERIFIED** (7 layer)
- Master AHSP/HSD untouched: **CONFIRMED**

---

---

## Update 2026-10-09 - Session 40K ACTIVE

| Phase | Status | Notes |
|-------|--------|-------|
| Task Sheet Fase 1 | LIVE | Inline edit + resize + sticky |
| Task Sheet Fase 2-4 | Backlog | Copy-paste Excel / WBS merge / Gantt spreadsheet |
| Resource Graph Union | LIVE | task_resources + assignments |
| Harsat Override | LIVE | Per-komponen isolated |
| Import Templates | LIVE | AHSP panjang + PUPR + Task + RAB |
| Cache optimization | LIVE | no-store + staleTimes 0 |
| AHSP Working isolation | LIVE | 7 layer guard |
| HSD Per-Project | LIVE | Manual + override + inline edit |
| Bug T5 Cost RAB | OPEN | Debug Session 40L |

Schema changes:
ALTER TABLE ahsp_components ADD COLUMN harsat_override NUMERIC NULL;
ALTER TABLE task_resources ADD COLUMN unit_price NUMERIC NULL;

---
