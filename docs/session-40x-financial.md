## SESSION 40X-FINANCIAL SUMMARY - CLOSED (Indirect Cost + Margin Dashboard)

**Durasi: ~3 jam. Focus: Menutup Fase 3 gap (Indirect Cost + Profit Margin).**

### Context

Cross-check workflow PUPR Fase 1-5 -> ProManage 78% compliant. Gap terbesar:
- Fase 3 -- RAP belum punya modul Indirect Cost (overhead, K3, asuransi)
- C-Suite butuh laporan untung/rugi proyek, bukan hanya jadwal

### Deliverables

1. **Migration 040** (`supabase/migrations/040_indirect_costs.sql`)
   - Table `project_indirect_costs`: id, project_id, category, label, amount, notes
   - Category CHECK: gaji, smkk, mess, asuransi, mobilisasi, bank_jaminan, lainnya
   - Kolom `projects.contingency_pct numeric(5,2) DEFAULT 5.00`
   - RLS 4 policies via `project_members` + super_admin bypass

2. **app/actions/indirect-costs.ts** -- 4 server actions (list/create/delete/updateContingency)

3. **components/financials/IndirectCostForm.tsx** (91 lines)
   - Dropdown 7 kategori + input label + amount + tombol Tambah
   - List + delete + sonner toast

4. **components/financials/MarginReport.tsx** (99 lines) -- Executive dashboard
   - Hero: Gross Margin % + health badge (Sehat/Perhatian/Kritis)
   - 4-card: Revenue (RAB), Direct (RAP), Indirect, Contingency
   - Horizontal bars: Revenue vs costs vs margin
   - Colors: emerald >=15%, amber 5-15%, rose <5%
   - Glassmorphism + shadow glow

5. **app/(dashboard)/reports/financial/page.tsx** -- Wrapper

6. **lib/config/navigation.ts** -- Menu entry 'Financial Report' (icon DollarSign)

### Verification (Production)

- Version: 15431183 (commit a5ce6d6)
- RAB: Rp 5.369.184.424
- RAP: Rp 5.369.184.424 (RAB=RAP karena HSD actual_price kosong)
- Contingency 5%: Rp 268.455.221
- Margin: -5.00% -> -5.93% (setelah insert Rp 50jt)
- Status: KRITIS (merah, expected -- RAB=RAP jadi margin negatif)

### Lessons Learned

1. **Supabase CLI `gen types` gagal** dengan `{"message":"Not Found"}` -- bukan
   blocker. Schema changes via Dashboard SQL Editor tetap works. Kalau file
   types.ts ter-truncate, restore via `git checkout HEAD -- lib/supabase/types.ts`.

2. **`(sb as any)` cast** untuk table/kolom baru (types belum regenerate).
   Pattern konsisten dengan codebase existing. Runtime safety tetap (Supabase
   reject query kalau column tidak ada).

3. **RLS via `project_members`** (bukan org_members) -- multi-tenant per-project.

4. **Migration file ke repo** -- meski schema sudah di-apply, WAJIB simpan di
   `supabase/migrations/` untuk reproducibility.

### Backlog Session 40X+ (Prioritas)

1. **Migrasi `sb_secret_*` proper** (CRITICAL security, ~3 jam)
2. **Contract & Adendum Tracker (Fase 1 gap)** -- Nomor Kontrak + CCO (~2 jam)
3. **Uptime monitoring + status page** (~1 hari)
4. Contingency % editor + category breakdown di Financial page (~1.5 jam)
5. Seed `project_hsd_overrides.override_actual_price` untuk demo RAP < RAB (~30 min)
6. Cleanup `.backup-*` folders (~30 min)

### Commits

- `a5ce6d6` feat(financials): indirect cost module + margin dashboard
- (pending) chore(db): save migration 040 to repo

---
