import pandas as pd
d = pd.read_csv('scripts/data/hsd-codes-needed.csv')
print(f'Total rows: {len(d)}')
print(f'Unique codes: {d["code"].nunique()}')
print(f'Kolom: {d.columns.tolist()}')
print()
# Group by component type
print('By component:')
print(d.groupby('component')['code'].nunique().to_string())
print()
# Show all codes sorted
print('All codes:')
for _, r in d.sort_values('code').iterrows():
    print(f'  {r["code"]:20s} {r["component"]:10s} count={r["count"]}')
