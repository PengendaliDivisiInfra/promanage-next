"""Audit 191 AHSP yang masih kosong — kenapa mereka tidak ada di Lampiran IV?"""
import pandas as pd
import re

meta = pd.read_csv("scripts/data/ahsp-se47-2026.csv")
v2 = pd.read_csv("scripts/data/ahsp-se47-2026-v2.csv")

covered = set(v2[v2["hsd_code"].notna()]["ahsp_code"])
still = sorted(set(meta["ahsp_code"]) - covered)

print("Still missing:", len(still))
print()

# Kelompokkan berdasarkan parent
groups = {}
for k in still:
    parent = re.sub(r"\.[a-z]$|\.[a-z]\.\d+$", "", k)
    groups.setdefault(parent, []).append(k)

print("Grouped by parent:")
for parent, codes in sorted(groups.items()):
    print(f"  {parent}: {len(codes)} varian")
    for c in codes[:5]:
        print(f"    - {c}")
    if len(codes) > 5:
        print(f"    ... dan {len(codes)-5} lainnya")
