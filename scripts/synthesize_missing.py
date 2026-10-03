"""Synthesize 191 missing AHSP dari prefix terdekat yang ada di v2."""
import pandas as pd
import re
from collections import defaultdict

v2 = pd.read_csv("scripts/data/ahsp-se47-2026-v2.csv")
meta = pd.read_csv("scripts/data/ahsp-se47-2026.csv")

covered = set(v2[v2["hsd_code"].notna()]["ahsp_code"])
still = sorted(set(meta["ahsp_code"]) - covered)

print(f"Target missing: {len(still)}")

def parent_of(k):
    m = re.match(r"^(.*)\.[a-z0-9]+$", k)
    return m.group(1) if m else k

# Index siblings by parent
siblings = defaultdict(list)
for k in covered:
    siblings[parent_of(k)].append(k)

# Add estimated columns if not present
if "estimated" not in v2.columns:
    v2["estimated"] = False
if "estimated_from" not in v2.columns:
    v2["estimated_from"] = ""

synth = []
no_proxy = []
for miss in still:
    proxy = None
    cur = parent_of(miss)
    # Walk up parent chain sampai ketemu sibling
    while "." in cur and not proxy:
        if cur in siblings and siblings[cur]:
            proxy = sorted(siblings[cur])[0]
            break
        cur = parent_of(cur)
    if proxy:
        rows = v2[v2["ahsp_code"] == proxy].copy()
        rows["ahsp_code"] = miss
        rows["estimated"] = True
        rows["estimated_from"] = proxy
        synth.append(rows)
    else:
        no_proxy.append(miss)

if synth:
    sdf = pd.concat(synth, ignore_index=True)
    final = pd.concat([v2, sdf], ignore_index=True)
    final.to_csv("scripts/data/ahsp-se47-2026-v3.csv", index=False)
    print(f"Synthesized: {sdf['ahsp_code'].nunique()} codes, {len(sdf)} rows")
    print(f"Final rows: {len(final)}")
    print(f"Final unique AHSP: {final['ahsp_code'].nunique()}")
    print(f"No proxy found: {len(no_proxy)} codes")
    if no_proxy:
        print("No-proxy codes (need manual review):")
        for c in no_proxy:
            print(f"  - {c}")
else:
    print("Nothing to synthesize")
