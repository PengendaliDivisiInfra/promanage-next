"""Merge v5 harga ke v3 -> v6, filter to meta AHSP only."""
import pandas as pd

v3 = pd.read_csv("scripts/data/ahsp-se47-2026-v3.csv")
v5 = pd.read_csv("scripts/data/ahsp-from-table-v5.csv")
meta = pd.read_csv("scripts/data/ahsp-se47-2026.csv")

meta_codes = set(meta["ahsp_code"].dropna())
print(f"Meta codes: {len(meta_codes)}")

# 1) Filter v5 to meta AHSP only
v5f = v5[v5["ahsp_code"].isin(meta_codes)].copy()
print(f"v5 rows (all): {len(v5)}")
print(f"v5 rows (meta only): {len(v5f)}")
print(f"v5 unique AHSP (meta): {v5f['ahsp_code'].nunique()}")

# 2) Dedupe: keep first (harga non-null diutamakan)
v5f["_has_price"] = v5f["harga_satuan"].notna()
v5f = v5f.sort_values("_has_price", ascending=False)
v5f = v5f.drop_duplicates(subset=["ahsp_code","hsd_code","component_type"], keep="first")
v5f = v5f.drop(columns=["_has_price"])
print(f"v5 rows (deduped): {len(v5f)}")
print(f"v5 with price (deduped): {v5f['harga_satuan'].notna().sum()}")

# 3) Merge onto v3 (left join, v3 preserved)
enrich_cols = ["ahsp_code","hsd_code","component_type","hsd_description","hsd_unit","harga_satuan","jumlah_harga"]
merged = v3.merge(v5f[enrich_cols], on=["ahsp_code","hsd_code","component_type"], how="left")

# 4) Fallback: kalau after merge masih kosong, coba merge on (ahsp_code, hsd_code) saja
mask_missing = merged["harga_satuan"].isna()
if mask_missing.any():
    v5f2 = v5f.drop_duplicates(subset=["ahsp_code","hsd_code"], keep="first")
    fallback = merged.loc[mask_missing, ["ahsp_code","hsd_code"]].merge(
        v5f2[["ahsp_code","hsd_code","hsd_description","hsd_unit","harga_satuan","jumlah_harga"]],
        on=["ahsp_code","hsd_code"], how="left"
    )
    for col in ["hsd_description","hsd_unit","harga_satuan","jumlah_harga"]:
        merged.loc[mask_missing, col] = fallback[col].values

merged.to_csv("scripts/data/ahsp-se47-2026-v6.csv", index=False)

print()
print("=" * 60)
print(f"v6 rows: {len(merged)}")
print(f"v6 unique AHSP: {merged['ahsp_code'].nunique()}")
print(f"v6 with harga_satuan: {merged['harga_satuan'].notna().sum()} ({100*merged['harga_satuan'].notna().sum()/len(merged):.1f}%)")
print(f"v6 with hsd_description: {merged['hsd_description'].notna().sum()}")
print(f"v6 with hsd_unit: {merged['hsd_unit'].notna().sum()}")
