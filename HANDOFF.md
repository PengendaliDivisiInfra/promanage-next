# HANDOFF - ProManage

**Last updated: 2026-10-14 (Session 40L CLOSE - Bug T5 FIXED + Recalc Worker 1102 FIXED)**
**Status: Vision 100% + Dashboard Premium + IPMR 5-Format + Snapshot Freeze + OBS Bulk-Assign + NDIA Portfolio + Enterprise Portfolio + Bug T5 CLOSED**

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
| IPMR Format 4 (Narrative) | LIVE -- PDF + XLSX + Mandatory Enforcement |
| IPMR Format 5 (Executive) | LIVE -- PDF + XLSX |
| Snapshot Freeze (ANSI-748) | LIVE -- Immutable monthly |
| Super Admin Console | Live |
| Global Master Data | 508 AHSP + 111 HSD + 10 Kategori SDA + 15 Faktor |
| Security | Multi-tenant isolated + super admin cross-tenant |
| Build | Sukses ~2 menit per deploy |
| Biaya | Rp 0 per bulan (Free Tier) |
| **Bug T5 (row RAB vs dialog)** | **FIXED -- row = dialog, mode plan/actual** |
| **Recalc Resource** | **FIXED -- client-side batch, no Worker 1102** |

---

## SESSION 40L SUMMARY - CLOSE

Durasi: ~8 jam. Focus: **Bug T5 Cost RAB + Trigger chain + Recalc Worker Limit**.

### Bugs Fixed

1. **Bug T5 - Task row total_cost pakai base, dialog pakai harsat**
   - Root: priority chain di `getTasksByProject` section 5b menaruh `stored_unit_price` (cache) di atas `harsat_override` (live)
   - Fix: ubah priority jadi `harsat > project_override > stored_unit_price > master.base`
   - File: `lib/supabase/tasks.ts`
   - Commit: `b5676dc`

2. **Dialog selalu tampil RAP, klik dari RAB pun**
   - Root: `listTaskAssignments` tidak tahu konteks klik (RAB vs RAP) -- selalu pakai `std_rate`
   - Fix: tambah param `mode: 'plan' | 'actual'`, resolve harga by mode
   - Files: `lib/resources/assignments.ts` (rewrite resolver), `app/actions/assignments.ts` (pass mode), `components/tasks/TaskCostDetailDialog.tsx` (prop `costMode`), `components/tasks/TaskSheet.tsx` (2 onClick: plan vs actual)
   - Commits: `695882e` + `18b2aff`

3. **Collision: prop `mode` vs state display mode**
   - Root: `TaskCostDetailDialog` sudah punya state internal `mode: Mode` (loading/summary/leaf/manual/empty)
   - Fix: rename prop baru jadi `costMode`
   - Commit: `695882e`

4. **task_resources.unit_price stale saat harsat diubah**
   - Root: `explodeTaskResources` cache `unit_price` di DB, tidak re-explode saat `ahsp_components.harsat_override` di-update
   - Fix: trigger `trg_ahsp_components_sync_task_resources` -- sync otomatis
   - File: `supabase/migrations/037_ahsp_components_sync_task_resources.sql`
   - Commit: `e72f4a3`

5. **ERROR 21000 di `sync_task_resources_to_assignments`**
   - Root: `INSERT ... SELECT` tanpa dedupe -- kalau HSD muncul 2x dalam 1 AHSP (mis. 2 baris Alat Excavator), SELECT hasilkan 2 row key sama -> ON CONFLICT gagal
   - Fix: CTE `deduped` dengan `GROUP BY task_id, resource_id` + `SUM(total_native)`
   - File: `supabase/migrations/038_fix_sync_assignments_dedupe.sql`
   - Commit: `e72f4a3`

6. **Recalc Resource gagal 25 dari 30 task (Cloudflare Worker 1102)**
   - Root: `recalculateProjectResources` loop 30 task SERIAL dalam 1 Worker invocation -> ~300 SQL queries -> CPU limit exceeded -> Worker dibunuh mid-loop
   - Fix: client-side batch loop (BATCH_SIZE=3), tiap batch 1 Worker invocation
   - Files: `app/actions/task-resources.ts` (`recalculateTaskBatch`), `components/tasks/TaskSheet.tsx` (progress state, loop)
   - Commit: `18b2aff`
   - Result: **30 task ok, 0 gagal, tanpa Worker 1102**

### Fitur Baru

**Δ RAB Column (rename dari `VAR`)**
- Header kolom: `Δ RAB` (dari `VAR` yang terlalu generik)
- Tooltip 6-baris: penjelasan RAB vs RAP vs Delta vs HEMAT/BOROS
- File: `components/tasks/TaskSheet.tsx`
- Commit: `e72f4a3`

### Verifikasi Production

- Task Sheet T101: COST RAB = 92.411, ACTUAL RAP = 88.393, Δ = +4.3%
- Dialog RAB: 92.411 (base) | Dialog RAP: 88.393 (actual)
- Row = dialog: konsisten
- Recalc Resource: 30 ok, 0 gagal
- Trigger chain: `pg_trigger` 3 trigger aktif (`trg_ahsp_components_sync_task_resources`, `trg_task_resources_sync`, `trg_assignments_recompute_cost`)

### Migration Applied to Production DB

| Migration | Purpose | Applied |
|---|---|---|
| `037_ahsp_components_sync_task_resources.sql` | Trigger sync saat harsat/coefficient berubah | 2026-10-14 |
| `038_fix_sync_assignments_dedupe.sql` | CTE dedupe + harsat priority di std_rate | 2026-10-14 |

### Backfill

- 93 row `task_resources.unit_price` NULL -> terisi (base_price atau harsat_override)

### Commits Session 40L

1. `b5676dc` - fix(t5): task row total_cost pakai harsat (live) > cached base
2. `695882e` - fix(t5): rename dialog cost prop mode->costMode (avoid collision dgn display mode)
3. `e72f4a3` - feat(t5): rename VAR header + trigger sync task_resources
4. `18b2aff` - fix(recalc): client-side batch loop, hindari Cloudflare Worker 1102

---

## SESSION 40K SUMMARY

Durasi: ~5 jam.

Fokus: **Resource Graph Union + Task Sheet Fase 1 (Spreadsheet Mode)**.

### Fitur

- **Resource Graph Union**: Union 2 sumber (`task_resources` AHSP, biru + `assignments` Manual, heatmap). Badge MNL/AHS. Filter `[Semua | Manual | AHSP]`. Gate edit capacity: hanya Manual.
- **Task Sheet Fase 1**: Inline edit (Name, Duration, Priority, Assignee), Keyboard (Klik 2x / Enter / F2 -> edit; Enter save; Esc cancel), Column resize (TanStack), Sticky freeze pane (ID + WBS), Saving guard (`savingRef`)
- **Harsat Override per-komponen** (isolated per-project)
- **Import Templates**: AHSP + PUPR + Task + RAB
- **Cache fixes**: `no-store` + `staleTimes 0`

### Fase 2-4 Task Sheet (Roadmap)

| Fase | Fitur | Estimasi |
|------|-------|----------|
| 2 | Copy-paste Excel (multi-cell TSV) + Formula bar (D1) | 2-3 jam |
| 3 | WBS merge cell + indent visual | 2-4 jam |
| 4 | Gantt spreadsheet mode (sync with Task Sheet) | 3-4 jam |

**Backlog D2** (Real formula engine `=SUM`): proyek terpisah 2-4 minggu (butuh `hyperformula`).

---

## SESSION 40J SUMMARY

Durasi: ~4 jam. Fokus: **Stabilisasi AHSP Working Copy + HSD Per-Project Isolation**.

Constraint utama:
- AHSP Working Copy = per-project, tidak menyentuh Master AHSP
- HSD = master global read-only + override/scope per-project
- Edit di Project A TIDAK affect Project B atau Master

### Bug Fixed (8 item)

1. `createAHSP` insert `is_master:true` -> fix `is_master:false` + `project_id`
2. `bulkDuplicateAHSP` insert kolom `notes` yang tidak ada
3. Kategori SDA dropdown kosong di dialog
4. `/settings/master-ahsp` masih tampil working copy
5. Badge MASTER tetap muncul di working copy card
6. `deleteWorkingAHSP` return "tidak ditemukan" untuk working copy global
7. Dropdown Master HSD kosong (`org_id=NULL` global)
8. Cross-project HSD leak (CRITICAL) -- query filter `project_id` + guard `updateComponentPrice`

### Fitur

- Edit Harga Komponen Inline (`updateComponentPrice`)
- Manual HSD -> update row `master_hsd` yang di-scope project
- Shared HSD -> upsert `project_hsd_overrides`

---

## 10 LAYER - SEMUA 100 PERCENT

1. Project Switcher (cookie: `pm_current_project`)
2. Task Sheet (3-cost RAB/RAP/LAP)
3. Gantt Chart (split view + arrows + export)
4. Resource Sheet (manual + drawer)
5. Assignment (export + summary)
6. Tracking (EVM + volume + daily target + weather)
7. Baseline (compare UI)
8. Lookahead (editable readiness)
9. Live RAB + RAP (3-Cost Override)
10. Resource Graph (heatmap + capacity)

Bonus: S-Curve Advanced, Daily Target, PDF RAB Logo, Super Admin Console, Dashboard Premium + Hybrid Scope, PMI/ANSI-EIA-748 Compliant EVM, IPMR Format 1/2/3/4/5.

---

## SUPER ADMIN

Super admin: `engineringf@gmail.com`

Fitur:
- Lihat dan akses SEMUA organisasi + project
- Edit master AHSP/HSD/Kategori SDA/Faktor
- Kelola user lintas org via `/settings/super-admin`
- Menu Super Admin Console di sidebar

Tambah super admin: `/settings/super-admin` -> tab Super Admins.

---

## INFRA

| Field | Value |
|-------|-------|
| Repo | github.com/PengendaliDivisiInfra/promanage-next |
| Working dir | `D:\promanage-next` |
| Supabase Project | zhcfpwkwbwarlzgqcsua |
| Region | ap-southeast-1 (Singapore) |
| Org ID utama | fbeeaae6-59f3-4187-a0be-2f4b5d1af800 |
| User ID super admin | f9e14c00-d618-4727-af7e-5d20003d1261 |

---

## BACKLOG PRIORITAS

1. Backfill 89 missing HSD (data)
2. Unit conversion seed -- `total_normalized` NULL di 37 Upah + 15 Alat
3. Sentry + Cloudflare Analytics (monitoring production)
4. Task Sheet Fase 2 (copy-paste Excel + Formula bar D1)
5. Sidebar menu link untuk IPMR (opsional, route sudah accessible)
6. Custom domain (butuh beli domain)
7. Backup strategy (Supabase auto-backup + export mingguan)
8. User onboarding docs

**Fitur non-IPMR (opsional):** Multi-pompa comparison, WhatsApp/email notification, Mobile PWA, Advanced analytics, Timeline Gantt full-page.

---

## ATURAN DEPLOY

1. `pnpm build` (lokal, cek `Compiled successfully`)
2. `git add -A` + `git commit` + `git push origin main`
3. Tunggu Cloudflare auto-build 1-2 menit
4. JANGAN pakai `pnpm run deploy` di Windows (EPERM symlink)

---

## POLA EDIT FILE

Multi-line here-string:
- `$content = @'...'@` (single-quoted here-string, literal, aman dari interpolasi)
- `[System.IO.File]::WriteAllText($path, $content, (New-Object System.Text.UTF8Encoding $false))` (UTF8 no-BOM)

CATATAN PENTING: `[System.IO.File]::WriteAllText` memakai .NET CWD, bukan PowerShell CWD. Selalu pakai `Join-Path` dengan `$ROOT` absolute.

Path dengan bracket `[id]` atau `(dashboard)`: pakai single quote atau `-LiteralPath`.

Rules:
- Hindari Unicode di source code (kecuali di UI string)
- JSX escape `<` jadi `&lt;`
- Cast `(supabase as any)` untuk kolom baru
- Server action file (`'use server'`): HANYA boleh export async function -> Type/constant taruh di `lib/` terpisah
- TS closure narrowing di forEach callback: pakai state object atau cast `as number` di return
- PowerShell variable di string: `$var` diikuti karakter alfanumerik akan di-parse sebagai satu nama -> pakai `${var}NEXT` kalau perlu suffix

### Constraint SQL Chain (Setelah Session 40L)

- `task_resources` -> trigger `trg_task_resources_sync` -> `sync_task_resources_to_assignments` -> `assignments`
- `ahsp_components` -> trigger `trg_ahsp_components_sync_task_resources` -> update `task_resources.unit_price`
- `assignments` -> trigger `trg_assignments_recompute_cost` -> update `tasks.total_cost`

Semua chain idempotent + dedupe-aware. Kalau nambah trigger baru, pastikan tidak ada infinite loop + handle duplicate key.

---

## CARA MULAI CHAT BARU

Copy-paste ini di chat baru:
Lanjut ProManage. Session 40L CLOSED - Bug T5 FIXED + Recalc 1102 FIXED.

STATUS:

Production: https://promanage-next.engineringf.workers.dev

Fase 0-8: 100 percent DONE

Vision 10 Layer: 100 percent

Dashboard Premium + EVM PMI/ANSI: LIVE

Super Admin Console: LIVE

IPMR Format 1/2/3/4/5: LIVE -- PDF + XLSX

Global Master Data: 508 AHSP + 111 HSD + 10 Kategori SDA + 15 Faktor

Bug T5 (row vs dialog): FIXED

Recalc Resource: 30 ok / 0 gagal

BACKLOG PRIORITAS (Session 40M):

Backfill 89 missing HSD

Unit conversion seed (37 Upah + 15 Alat total_normalized NULL)

Sentry + Cloudflare Analytics

Task Sheet Fase 2 (copy-paste Excel + Formula bar D1)

TASK: (sebutkan)

Buka HANDOFF.md di root repo untuk detail.

---

Last updated: 2026-10-14 (Session 40L CLOSED)