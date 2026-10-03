import pandas as pd
d = pd.read_csv("scripts/data/ahsp-from-table-v5.csv")
print("Total rows:", len(d))
print()
# Cek hsd_code yang seharusnya ada
for code in ["M.142.a", "M.142.c", "M.125.d", "M.149", "To.18"]:
    hits = d[d["hsd_code"] == code]
    print(f"{code}: {len(hits)} rows")
print()
# Cek ahsp_code A.1.06.*
a106 = d[d["ahsp_code"].str.startswith("A.1.06", na=False)]
print(f"A.1.06.* rows: {len(a106)}")
if len(a106):
    print(a106[["ahsp_code","hsd_code","coefficient"]].head(15).to_string())
else:
    print("EMPTY - parser tidak catch A.1.06.* sama sekali")
