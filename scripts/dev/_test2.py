import pandas as pd
d = pd.read_csv('scripts/data/ahsp-from-table-v5.csv')
meta = pd.read_csv('scripts/data/ahsp-se47-2026.csv')
meta_codes = set(meta['ahsp_code'].dropna())
d_meta = d[d['ahsp_code'].isin(meta_codes)]
print(f'Rows (all): {len(d)}')
print(f'Rows (meta only): {len(d_meta)}')
print(f'Unique AHSP (meta): {d_meta["ahsp_code"].nunique()} / {len(meta_codes)}')
print(f'With price (meta): {d_meta["harga_satuan"].notna().sum()}')
