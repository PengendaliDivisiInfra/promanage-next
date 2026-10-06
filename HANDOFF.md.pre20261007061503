# HANDOFF - ProManage Session 21+

**Last updated: 2026-10-07 (Session 38 CLOSE)**
**Status:** Vision ~99.9% (10/10 layer 100% + 3-Cost Bisnis + Super Admin Console)

---

## STATUS PROYEK

| Item | Value |
|------|-------|
| Fase 0-8 | 100% DONE |
| Vision | ~99.9% (10/10 layer 100% + 3-Cost + Super Admin) |
| Layer 100% | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| Build | Sukses |
| Migrations | RLS update (Session 38) — no schema change |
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
| Org ID utama | fbeeaae6-59f3-4187-a0be-2f4b5d1af800 |
| User ID (super admin) | f9e14c00-d618-4727-af7e-5d20003d1261 |

---

## LOGIN EMAIL (PENTING)

- **Login Google**: engineringf@gmail.com (SINGLE-E)
- **profiles.email DB**: engineeringf@gmail.com (DOUBLE-E, typo historis)
- Migration pakai email DOUBLE-E supaya match profiles table

---

## SUPER ADMIN (Session 38)

**Super admin email:**
- engineringf@gmail.com (kamu)

**Fitur super admin:**
- Lihat & akses SEMUA organisasi + project (cross-tenant)
- Edit master AHSP/HSD/Kategori SDA/Faktor Referensi
- Kelola user lintas org via /settings/super-admin (3 tab)
- Menu Super Admin Console di sidebar (conditional)

**Buat super admin baru:**
- Via UI: /settings/super-admin -> Tab "Super Admins" -> tambah email
- Via SQL: UPDATE public.profiles SET is_super_admin = TRUE WHERE email = 'x@example.com';

---

## SECURITY FIX (Session 38)

**OAuth callback fix:** user baru TIDAK auto-join org default.
- New user: profile di-create dengan org_id = NULL -> redirect /onboarding
- User existing tanpa org -> /onboarding
- User dengan org -> /dashboard

**Global master data:**
- RLS: SELECT global untuk semua authenticated user
- INSERT/UPDATE/DELETE: hanya super admin
- master_hsd: global read + project-specific HSD tetap per-project

**Master menu guard:**
- Hanya super admin melihat menu Master di sidebar
- Owner/admin org biasa: menu master HILANG, URL direct redirect /dashboard
- Member: tidak bisa akses

---

## MIGRATIONS (RINGKAS)

- 001-017 — initial + fitur fase 0-8
- 018-023 — resource assignment + progress history
- 024-031 — daily target + fix RLS
- 032 — readiness + tasks
- 036 — cost override RAP
- **Session 38:** RLS policies global master (drop + create, no schema change)

---

## TASK BERIKUTNYA - Session 39

### Prioritas
1. **Custom domain** promanage.engineringf.com
   - Cloudflare Workers: Add Custom Domain
   - Google OAuth: add redirect URI https://promanage.engineringf.com/auth/callback
   - Supabase Auth: Site URL + Redirect URLs

2. **Update docs** (Session 38 log) — done

3. **Full E2E test** (opsional, recommended)
   - Signup user baru -> onboarding -> buat project -> AHSP working copy -> RAB
   - Verify cross-tenant isolation

4. **Optional:** Fetch 89 missing HSD (Lampiran I)

---

## ATURAN DEPLOY (WAJIB)

1. pnpm build (lokal, cek "Compiled successfully")
2. git add + commit + push origin main
3. Tunggu Cloudflare auto-build 1-2 menit
4. JANGAN pakai pnpm run deploy di Windows (EPERM symlink)

---

## POLA EDIT FILE (WAJIB)

**Multi-line (here-string SINGLE-QUOTED):**

    $content = @'
    line 1
    line 2
    '@
    [System.IO.File]::WriteAllText($path, $content, (New-Object System.Text.UTF8Encoding $false))

**Path dengan bracket [id] atau (dashboard):**
- Pakai single quote: 'app/(dashboard)/...'
- Atau -LiteralPath untuk Get-Content / Test-Path

**Other rules:**
- Hindari Unicode di source code (emoji, Greek) -> pakai ASCII
- JSX: escape < jadi &lt;, > jadi &gt;
- JANGAN pakai $lines = @("...", "...") untuk file dengan className="..." -> parse error
- Cast (supabase as any) untuk kolom baru yang types belum regen
- Line-based replace kalau Replace() string gagal karena indentation mismatch

---

## VISION 10 LAYER - STATUS

| # | Layer | Status | Notes |
|:-:|-------|:------:|-------|
| 1 | Project Switcher | 100% | Cookie-based |
| 2 | Task Sheet | 100% | 3-cost (RAB/RAP/LAP) |
| 3 | Gantt Chart | 100% | Split view + arrows + export + constraint |
| 4 | Resource Sheet | 100% | Manual + drawer + bulk delete |
| 5 | Assignment | 100% | Export + summary |
| 6 | Tracking | 100% | EVM + volume + daily target + history |
| 7 | Baseline | 100% | Compare UI + snapshot diff |
| 8 | Lookahead | 100% | Editable readiness + weekly |
| 9 | Live RAB + RAP | 100% | 3-Cost Override |
| 10 | Resource Graph | 100% | Heatmap + capacity |

**Semua layer: 100% DONE.**

---

## REFERENSI DOKUMENTASI

| File | Isi |
|------|-----|
| README.md | Onboarding + consolidated docs |
| MIGRATION.md | Master plan |
| MIGRATION_PHASES.md | Checklist detail |
| MIGRATION_LOG.md | Log kronologis per milestone |
| SESSION.md | Ringkasan per sesi kerja |
| HANDOFF.md | File ini |

---

## CARA MULAI CHAT BARU

Copy-paste ini di chat baru:

    Lanjut ProManage dari chat sebelumnya. Session 38 baru CLOSED.

    STATUS:
    - Fase 0-8: 100% DONE
    - Vision: ~99.9% (10/10 layer 100% + Super Admin Console)
    - Build sukses, 15 commits Session 38
    - Super Admin Console live

    TASK BERIKUTNYA - Session 39:
    - Custom domain promanage.engineringf.com (15 menit)
    - Full E2E test
    - Optional: fetch 89 missing HSD

    Buka HANDOFF.md di root repo untuk detail lengkap.
    Start Session 39: Custom Domain + E2E Test.

---

**Last updated: 2026-10-07 (Session 38 CLOSE)**