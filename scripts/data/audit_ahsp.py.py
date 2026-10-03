import pandas as pd
from pathlib import Path

DATA = Path("scripts/data")

# ---------- 1. Excel AHSP ----------
print("=" * 70)
print("EXCEL: AHSP_SDA_2026_SE47_LENGKAP.xlsx")
print("=" * 70)
xl = pd.read_excel(DATA / "AHSP_SDA_2026_SE47_LENGKAP.xlsx")
print("Shape:", xl.shape)
print("Kolom:", xl.columns.tolist())
print(xl.head(5).to_string())

# ---------- 2. CSV AHSP (kandidat lebih baru) ----------
print("\n" + "=" * 70)
print("CSV: ahsp-se47-2026.csv")
print("=" * 70)
csv = pd.read_csv(DATA / "ahsp-se47-2026.csv")
print("Shape:", csv.shape)
print("Kolom:", csv.columns.tolist())
print(csv.head(5).to_string())

# ---------- 3. HSD codes needed ----------
print("\n" + "=" * 70)
print("CSV: hsd-codes-needed.csv")
print("=" * 70)
need = pd.read_csv(DATA / "hsd-codes-needed.csv")
print("Shape:", need.shape)
print("Kolom:", need.columns.tolist())
print(need.head(10).to_string())

# ---------- 4. Klasifikasi A/B/C ----------
def classify(df, kode_col, isi_col, label):
    print(f"\n--- Klasifikasi {label} ---")
    if kode_col not in df.columns or isi_col not in df.columns:
        print(f"  SKIP: kolom {kode_col!r} / {isi_col!r} tidak ada")
        return
    A = df[df[kode_col].notna() & df[isi_col].isna()]
    BC = df[df[kode_col].isna()]
    print(f"  Total baris : {len(df)}")
    print(f"  A  (kode ada, isi kosong): {len(A)}")
    print(f"  B/C (kode NaN)           : {len(BC)}")
    print(f"  Isi NaN total            : {df[isi_col].isna().sum()}")
    if len(A):
        print("  Sampel A:", A[kode_col].head(10).tolist())
    if len(BC):
        print("  Sampel B/C index:", BC.index[:10].tolist())

# Deteksi kolom otomatis
def pick(cols, keys):
    for c in cols:
        if any(k in c.lower() for k in keys):
            return c
    return None

xl_kode  = pick(xl.columns,  ["kode"])
xl_isi   = pick(xl.columns,  ["uraian", "deskripsi", "nama", "ahsp"])
classify(xl, xl_kode, xl_isi, "Excel")

csv_kode = pick(csv.columns, ["kode"])
csv_isi  = pick(csv.columns, ["uraian", "deskripsi", "nama", "ahsp"])
classify(csv, csv_kode, csv_isi, "CSV ahsp-se47-2026")

# ---------- 5. Cross-check: 382 needed vs Excel vs CSV ----------
print("\n" + "=" * 70)
print("CROSS-CHECK: hsd-codes-needed vs sumber")
print("=" * 70)
need_col = need.columns[0]
need_set = set(need[need_col].astype(str).str.strip())

for label, df, kc in [("Excel", xl, xl_kode), ("CSV", csv, csv_kode)]:
    if not kc: continue
    have_set = set(df[kc].dropna().astype(str).str.strip())
    missing = need_set - have_set
    print(f"  {label}: needed={len(need_set)}  have={len(have_set)}  missing={len(missing)}")
    if missing:
        print("    contoh missing:", list(missing)[:10])