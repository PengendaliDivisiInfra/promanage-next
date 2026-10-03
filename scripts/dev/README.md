# scripts/dev/

Diagnostic & temporary scripts. **Bukan production pipeline.**

## Isi

- `_*.py` — scratch scripts, ad-hoc diagnostics (test1, dump, check, dll)
- `audit_missing_ahsp.py` — analyze missing AHSP codes
- `audit_hsd_coverage.py` — HSD coverage vs meta

## Production scripts (di parent `scripts/`)

- `parse_lampiran_iv_v5.py` — parser PDF → CSV (v4.2)
- `build_hsd_master.py` — build HSD master dari raw output
- `synthesize_missing.py` — proxy synthesis untuk 8.c (191 missing codes)

## Cleanup Policy

Script di folder ini boleh dihapus kalau sudah tidak relevan.
Kalau di-reuse sering, promosikan ke `scripts/` sebagai production.
