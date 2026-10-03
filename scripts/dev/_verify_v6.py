import pandas as pd
v6 = pd.read_csv("scripts/data/ahsp-se47-2026-v6.csv")
# Need coefficient from v3 (already there)
v6['calc'] = v6['coefficient'] * v6['harga_satuan']
# No jumlah_harga column yet — skip if missing
print('Rows with both koef & harga:', (v6['harga_satuan'].notna()).sum())
print('Sample A.3.07.2b.11:')
s = v6[v6['ahsp_code']=='A.3.07.2b.11'][['hsd_code','hsd_description','hsd_unit','coefficient','harga_satuan']]
print(s.to_string())
