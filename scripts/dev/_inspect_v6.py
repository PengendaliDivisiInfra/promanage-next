import pandas as pd
v6 = pd.read_csv("scripts/data/ahsp-se47-2026-v6.csv")
# Cari kode yang punya harga & deskripsi lengkap
sample = v6[v6['harga_satuan'].notna()].head(15)
print(sample[['ahsp_code','component_type','hsd_code','hsd_description','hsd_unit','coefficient','harga_satuan']].to_string())

# Top HSD codes yang covered
print()
print("Top HSD codes covered (by frequency):")
top = v6[v6['harga_satuan'].notna()].groupby('hsd_code').size().sort_values(ascending=False).head(15)
print(top.to_string())

# HSD codes yang missing
print()
print("HSD codes missing (sample):")
missing = v6[v6['harga_satuan'].isna()]['hsd_code'].value_counts().head(15)
print(missing.to_string())
