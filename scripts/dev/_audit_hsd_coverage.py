import pandas as pd
v3 = pd.read_csv('scripts/data/ahsp-se47-2026-v3.csv')
needed = pd.read_csv('scripts/data/hsd-codes-needed.csv')

v3_hsd = set(v3['hsd_code'].dropna().unique())
needed_hsd = set(needed['code'].dropna().unique())

print(f'HSD codes di v3: {len(v3_hsd)}')
print(f'HSD codes needed: {len(needed_hsd)}')
print(f'Overlap (sudah ada di v3): {len(v3_hsd & needed_hsd)}')
print(f'Missing (belum ada di v3): {len(needed_hsd - v3_hsd)}')
print()
print('Sample missing:', sorted(needed_hsd - v3_hsd)[:20])
