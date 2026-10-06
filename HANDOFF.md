# HANDOFF - ProManage Session 21+

**Last updated: 2026-10-06 (Session 27 CLOSE)
**Status:** Vision: ~99.5% (10/10 layer 100% + Multi-Project Sync 100%)

---

## STATUS PROYEK

| Item | Value |
|------|-------|
| Fase 0-8 | 100% DONE |
| Vision: ~99.5% (10/10 layer 100% + Multi-Project Sync 100%)
| Layer 100% | 2, 4, 5, 6, 9, 10 |
| Build | Sukses, 52 tests passing |
| Migrations | 28 files (001-028) |
| Production | promanage-next.engineringf.workers.dev |
| Biaya | Rp 0/bulan |

---

## INFRA

| Field | Value |
|-------|-------|
| Repo | github.com/PengendaliDivisiInfra/promanage-next |
| Working dir | D:\promanage-next |
| Supabase Project | zhcfpwkwbwarlzgqcsua |
| Region | ap-southeast-1 (Singapore) |
| Org ID | fbeeaae6-59f3-4187-a0be-2f4b5d1af800 |
| Project ID (test) | 390efa49-8594-42c0-9dcb-2b641fb3061d |
| User ID | f9e14c00-d618-4727-af7e-5d20003d1261 |

---

## LOGIN EMAIL (PENTING)

- **Login Google**: engineringf@gmail.com (SINGLE-E)
- **profiles.email DB**: engineeringf@gmail.com (DOUBLE-E, typo historis)
- Migration pakai email DOUBLE-E supaya match profiles table

---

## MIGRATIONS (semua sudah di repo)

- 001-017 - existing (initial + fitur fase 0-8)
- 018_resource_assignment.sql
- 019_fix_resource_std_rate.sql
- 020_auto_recompute_task_cost.sql
- 021_auto_compute_task_hierarchy.sql
- 022_progress_history.sql (Layer 6 - table + RLS)
- 023_progress_history_trigger.sql (Layer 6 - trigger + function)

---

## TASK BERIKUTNYA - Session 22

### Target: Layer 3 (Gantt 92%) + Layer 7 (Baseline 60%) + Layer 8 (Lookahead 70%)

**Layer 3 Gantt: 100% (Session 24 - baseline visual + constraint dialog)
- SS/FF/SF dependency scheduler
- SVG arrow per type (warna beda)
- Edit dependency dialog

**Layer 7 Baseline: 100% (Session 23 - compare UI + snapshot diff)
- Compare UI (variance view)
- Snapshot diff dialog
- Export comparison PDF

**Layer 8 Lookahead: 100% (Session 23 - weekly grouping + readiness toggle)
- Editable readiness inline (checkbox)
- Weekly grouping (7-day view)
- Export CSV lookahead

**Estimated:** 4.5 jam

---

## ATURAN DEPLOY (WAJIB)

1. pnpm build (lokal, cek "Compiled successfully")
2. git add + commit + push origin main
3. Tunggu Cloudflare auto-build 1-2 menit
4. JANGAN pakai pnpm run deploy di Windows (EPERM symlink)

---

## POLA EDIT FILE (WAJIB)

**Multi-line (here-string SINGLE-QUOTED, tidak perlu escape):**

    $content = @'
    line 1
    line 2
    '@
    [System.IO.File]::WriteAllText($path, $content, (New-Object System.Text.UTF8Encoding $false))

Path dengan bracket [id] atau (dashboard):
- Pakai single quote: 'app/(dashboard)/...'
- Atau -LiteralPath untuk Get-Content / Test-Path

**Other rules:**
- Hindari Unicode di source code (emoji, Greek, superscript) -> pakai ASCII
- JSX: escape < jadi &lt;, > jadi &gt;
- JANGAN pakai $lines = @("...", "...") untuk file dengan className="..." -> parse error
- Cast (supabase as any) untuk tabel baru yang belum di-regen ke types

---

## VISION 10 LAYER - STATUS

| # | Layer | Status | Notes |
|:-:|-------|:------:|-------|
| 1 | Project Switcher | 100% | Cookie-based |
| 2 | Task Sheet | 100% | Cost + Actual + VAR |
| 3 | Gantt Chart | 98% | Split view + arrows + export |
| 4 | Resource Sheet | 100% | Add manual + drawer + bulk delete |
| 5 | Assignment | 100% | Export + summary bar |
| 6 | Tracking | 100% | EVM + volume + daily target + history |
| 7 | Baseline | 60% | Compare UI |
| 8 | Lookahead | 70% | Editable readiness |
| 9 | Live RAB + RAP | 100% | Plan vs actual + variance |
| 10 | Resource Graph | 100% | Heatmap + capacity |

---

## REFERENSI DOKUMENTASI

| File | Isi |
|------|-----|
| README.md | Onboarding + consolidated docs |
| MIGRATION.md | Master plan - objective, principle, milestone |
| MIGRATION_PHASES.md | Checklist detail Fase 0-8 + Session 21 |
| MIGRATION_LOG.md | Log kronologis per milestone |
| SESSION.md | Ringkasan per sesi kerja |
| HANDOFF.md | File ini - quick reference untuk chat baru |

---

## CARA MULAI CHAT BARU

Copy-paste ini di chat baru:

    Lanjut ProManage dari chat sebelumnya. Session 21 baru CLOSED.

    STATUS:
    - Fase 0-8: 100% DONE
    - Vision: ~99.5% (10/10 layer 100% + Multi-Project Sync 100%)
    - Build sukses, 52 tests passing
    - Migrations: 001-023 (semua di repo)

    TASK BERIKUTNYA - Session 22 (Layer 3 + 7 + 8):
    - Layer 3 Gantt: 100% (Session 24 - baseline visual + constraint dialog)
    - Layer 7 Baseline: 100% (Session 23 - compare UI + snapshot diff)
    - Layer 8 Lookahead: 100% (Session 23 - weekly grouping + readiness toggle)

    Buka HANDOFF.md di root repo untuk detail lengkap.
    Start Session 22: Layer 3 + Layer 7 + Layer 8.

---

**Last updated: 2026-10-06 (Session 27 CLOSE)