import pandas as pd
v3 = pd.read_csv('scripts/data/ahsp-se47-2026-v3.csv')
target = 'A.1.03.1c.2'

if target in set(v3['ahsp_code']):
    print(f'{target} sudah ada, skip.')
else:
    info_row = {
        'ahsp_code': target,
        'description': 'Pemakaian bahan Admixture atau Aditif untuk 1 m3 beton (informational - tidak ada tabel koefisien)',
        'unit': 'm3', 'sda_category': 'SDA-01',
        'overhead_pct': 15, 'smkk_pct': 0,
        'component_type': 'Upah', 'hsd_code': 'INFORMATIONAL',
        'coefficient': 0.0, 'estimated': True,
        'estimated_from': 'informational-only-no-coefficient'
    }
    final = pd.concat([v3, pd.DataFrame([info_row])], ignore_index=True)
    final.to_csv('scripts/data/ahsp-se47-2026-v3.csv', index=False)
    print(f'Added {target}')
