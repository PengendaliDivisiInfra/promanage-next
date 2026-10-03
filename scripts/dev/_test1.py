import pandas as pd
d = pd.read_csv('scripts/data/ahsp-from-table-v5.csv')
total = len(d)
uniq = d['ahsp_code'].nunique()
with_price = d['harga_satuan'].notna().sum()
pct = 100 * with_price / total if total else 0
print(f'Rows: {total}')
print(f'Unique AHSP: {uniq}')
print(f'With price: {with_price} ({pct:.1f}%)')
