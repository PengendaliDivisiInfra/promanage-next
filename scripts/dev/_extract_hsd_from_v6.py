import csv
import json

# Extract unique HSD dari v6
seen = {}
with open('scripts/data/ahsp-se47-2026-v6.csv', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for r in reader:
        code = (r.get('hsd_code') or '').strip()
        desc = (r.get('hsd_description') or '').strip()
        unit = (r.get('hsd_unit') or '').strip()
        price_raw = (r.get('harga_satuan') or '').strip()
        if code and desc and code not in seen:
            try:
                price = float(price_raw) if price_raw else None
            except ValueError:
                price = None
            seen[code] = {'code': code, 'name': desc, 'unit': unit, 'price': price}

# Tulis CSV output
with open('scripts/data/hsd-enrich-from-v6.csv', 'w', encoding='utf-8', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=['code', 'name', 'unit', 'base_price'])
    writer.writeheader()
    for code, d in sorted(seen.items()):
        writer.writerow({
            'code': code,
            'name': d['name'],
            'unit': d['unit'],
            'base_price': d['price'] if d['price'] is not None else '',
        })

print(f'✅ Wrote {len(seen)} HSD to scripts/data/hsd-enrich-from-v6.csv')
print()
print('Breakdown by category:')
from collections import Counter
cats = Counter()
for code in seen:
    prefix = code[0]
    if prefix == 'L': cats['Upah'] += 1
    elif prefix == 'M': cats['Bahan'] += 1
    elif prefix in ('E', 'T'): cats['Alat'] += 1
    else: cats['Other'] += 1
for k, v in cats.items():
    print(f'  {k}: {v}')