"""Build hsd_master dari v4.1, lalu join ke v3 on hsd_code saja."""
import pandas as pd

v3 = pd.read_csv("scripts/data/ahsp-se47-2026-v3.csv")
v5 = pd.read_csv("scripts/data/ahsp-from-table-v5.csv")  # v4.1 output

print(f"v3 rows: {len(v3)}")
print(f"v5 rows: {len(v5)}")
print(f"v5 with price: {v5['harga_satuan'].notna().sum()}")
print(f"v3 unique hsd: {v3['hsd_code'].nunique()}")
print(f"v5 unique hsd (with price): {v5[v5['harga_satuan'].notna()]['hsd_code'].nunique()}")

# Build hsd_master: 1 row per hsd_code
v5p = v5[v5["harga_satuan"].notna()].copy()
# Dedupe: keep first per hsd_code (harga sama untuk semua AHSP yang pakai)
hsd_master = v5p.drop_duplicates(subset=["hsd_code"], keep="first")[
    ["hsd_code", "hsd_description", "hsd_unit", "harga_satuan"]
].copy()
print(f"\nhsd_master rows: {len(hsd_master)}")

# Join v3 with hsd_master on hsd_code
v6 = v3.merge(hsd_master, on="hsd_code", how="left")

# Stats
v6_price = v6["harga_satuan"].notna().sum()
v6_desc = v6["hsd_description"].notna().sum()
v6_unit = v6["hsd_unit"].notna().sum()
print()
print("=" * 60)
print(f"v6 rows: {len(v6)}")
print(f"v6 unique AHSP: {v6['ahsp_code'].nunique()}")
print(f"v6 with harga_satuan: {v6_price} ({100*v6_price/len(v6):.1f}%)")
print(f"v6 with hsd_description: {v6_desc} ({100*v6_desc/len(v6):.1f}%)")
print(f"v6 with hsd_unit: {v6_unit} ({100*v6_unit/len(v6):.1f}%)")

# Which hsd_codes from v3 are missing?
v3_hsd = set(v3["hsd_code"].dropna().unique())
master_hsd = set(hsd_master["hsd_code"].dropna().unique())
missing_hsd = v3_hsd - master_hsd
print(f"\nv3 unique hsd_code: {len(v3_hsd)}")
print(f"Master unique hsd_code: {len(master_hsd)}")
print(f"Missing dari master: {len(missing_hsd)}")
if missing_hsd:
    print(f"Sample missing: {sorted(missing_hsd)[:15]}")

v6.to_csv("scripts/data/ahsp-se47-2026-v6.csv", index=False)
print(f"\nWrote scripts/data/ahsp-se47-2026-v6.csv")
