# 🚀 HANDOFF — ProManage Session 21+

**Last updated:** 2026-10-05 (Session 20 close)
**Status:** Vision ~90% (4 layer 100%)

---

## 📊 STATUS PROYEK

| Item | Value |
|------|-------|
| Fase 0-8 | 100% DONE |
| Vision 10 layer | **~90%** |
| Layer 100% | 2, 5, 9, 10 |
| Build | Sukses, 52 tests passing |
| Migrations | 21 files (001-021) |
| Production | promanage-next.engineringf.workers.dev |
| Biaya | Rp 0/bulan |

---

## 🔧 INFRA

| Field | Value |
|-------|-------|
| Repo | github.com/PengendaliDivisiInfra/promanage-next |
| Working dir | `D:\promanage-next` |
| Supabase Project | `zhcfwpkwbwarlzgqcsua` |
| Region | ap-southeast-1 (Singapore) |
| Org ID | `fbeeaae6-59f3-4187-a0be-2f4b5d1af800` |
| Project ID (test) | `390efa49-8594-42c0-9dcb-2b641fb3061d` |
| User ID | `f9e14c00-d618-4727-af7e-5d20003d1261` |

---

## 📧 LOGIN EMAIL (PENTING)

- **Login Google**: `engineringf@gmail.com` (SINGLE-E)
- **profiles.email DB**: `engineeringf@gmail.com` (DOUBLE-E, typo historis)
- Migration pakai email **DOUBLE-E** supaya match profiles table

---

## 📦 MIGRATIONS (semua sudah di repo)

- `001-017` — existing (initial + fitur fase 0-8)
- `018_resource_assignment.sql` — extend resources + assignments
- `019_fix_resource_std_rate.sql` — fix std_rate = 0
- `020_auto_recompute_task_cost.sql` — trigger recompute cost
- `021_auto_compute_task_hierarchy.sql` — trigger recompute outline_level + is_summary

---

## 🎯 TASK BERIKUTNYA — Session 21

### Target: Layer 6 (Tracking) + Layer 4 (Resource Sheet) → 100%

**Layer 6 Tracking (70% → 100%):**
- Historical progress snapshot (per hari/minggu)
- Milestone tracker (list + actual vs planned)
- Delay analysis (finish_date > deadline)
- Input progress UI

**Layer 4 Resource Sheet (85% → 100%):**
- Add manual resource (non-AHSP: sewa alat, jasa)
- Detail drawer per resource (assignments breakdown)
- Bulk delete multi-select
- Cost rollup export

**Estimated:** 2.5 jam

---

## ⚠️ ATURAN DEPLOY (WAJIB)

1. `pnpm build` (lokal, cek "Compiled successfully")
2. `git add + commit + push origin main`
3. Tunggu Cloudflare auto-build 1-2 menit
4. **JANGAN** pakai `pnpm run deploy` di Windows (EPERM symlink)

---

## 🔨 POLA EDIT FILE (WAJIB)

**Single-line here-string (aman):**
```powershell
 = 'single line content'
[System.IO.File]::WriteAllText(, , (New-Object System.Text.UTF8Encoding False))
```

**Multi-line (PAKAI ARRAY OF LINES — hindari here-string trap):**
```powershell
docs(session-20): update MIGRATION docs (Layer 2/5/9/10 = 100%)  - MIGRATION.md: Session 20 note di header - MIGRATION_LOG.md: Session 20 entry kronologis - MIGRATION_PHASES.md: Session 20 checklist  Ref: Session 20 final - 4 layer 100%, vision ~90% = @(
  "line 1",
  "line 2",
  ""
)
 = docs(session-20): update MIGRATION docs (Layer 2/5/9/10 = 100%)  - MIGRATION.md: Session 20 note di header - MIGRATION_LOG.md: Session 20 entry kronologis - MIGRATION_PHASES.md: Session 20 checklist  Ref: Session 20 final - 4 layer 100%, vision ~90% -join "`n"
[System.IO.File]::WriteAllText(, , (New-Object System.Text.UTF8Encoding False))
```

**Path dengan bracket [id]:**
- Pakai `-LiteralPath` atau `[System.IO.File]::ReadAllText`
- Contoh: `Get-Content -LiteralPath "app\(dashboard)\reports\rab\[projectId]\page.tsx"`

**Path dengan (dashboard):**
- Pakai single quote: `'app/(dashboard)/...'`

**Other rules:**
- Hindari Unicode di source code (emoji, Greek, superscript) → pakai ASCII
- JSX: escape `<` jadi `&lt;`, `>` jadi `&gt;`
- Commit multi-line: pakai temp file `git commit -F `

---

## 📊 VISION 10 LAYER — STATUS

| # | Layer | Status | Notes |
|:-:|-------|:------:|-------|
| 1 | Project Switcher | ✅ 100% | Cookie-based |
| 2 | Task Sheet | ✅ 100% | Cost + Actual + VAR |
| 3 | Gantt Chart | 🟡 92% | SS/FF/SF pending |
| 4 | Resource Sheet | 🟡 85% | Add manual + detail |
| 5 | Assignment | ✅ 100% | Export + summary bar |
| 6 | Tracking | 🟡 70% | History + milestone |
| 7 | Baseline | 🟡 60% | Compare UI |
| 8 | Lookahead | 🟡 70% | Editable readiness |
| 9 | Live RAB + RAP | ✅ 100% | Plan vs actual + variance |
| 10 | Resource Graph | ✅ 100% | Heatmap + capacity |

---

## 📚 REFERENSI DOKUMENTASI

| File | Isi |
|------|-----|
| `README.md` | Onboarding + consolidated docs |
| `MIGRATION.md` | Master plan — objective, principle, milestone |
| `MIGRATION_PHASES.md` | Checklist detail Fase 0-8 + Session 20/21 |
| `MIGRATION_LOG.md` | Log kronologis per milestone |
| `SESSION.md` | Ringkasan per sesi kerja |
| `HANDOFF.md` | **File ini** — quick reference untuk chat baru |

---

## 🚦 CARA MULAI CHAT BARU

**Copy-paste ini di chat baru:**

```
Lanjut ProManage dari chat sebelumnya. Session 20 baru CLOSED.

STATUS:
- Fase 0-8: 100% DONE
- Vision 10 layer: ~90% (Layer 2, 5, 9, 10 = 100%)
- Build sukses, 52 tests passing
- Last commit: docs Session 20

INFRA:
- Repo: github.com/PengendaliDivisiInfra/promanage-next
- Working dir: D:\promanage-next
- Supabase: zhcfwpkwbwarlzgqcsua
- Org ID: fbeeaae6-59f3-4187-a0be-2f4b5d1af800
- Project ID (test): 390efa49-8594-42c0-9dcb-2b641fb3061d

MIGRATIONS APPLIED: 001-021 (semua di repo)

TASK BERIKUTNYA - Session 21 (Layer 6 + 4):
- Layer 6 Tracking (70% -> 100%): historical, milestone, delay
- Layer 4 Resource Sheet (85% -> 100%): add manual, detail drawer

Buka HANDOFF.md di root repo untuk detail lengkap.
Start Session 21: Layer 6 + Layer 4.
```

---

**Last updated:** 2026-10-05