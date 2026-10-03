import pandas as pd
meta = pd.read_csv("scripts/data/ahsp-se47-2026.csv")
codes = set(meta["ahsp_code"].dropna())
tests = ["A.1.06.1a", "A.1.06.1b.1", "A.1.06.1b.2", "A.1.06.1b.3", "A.1.06"]
for t in tests:
    print(f"{t}: {'YES' if t in codes else 'NO'}")
# Count A.1.06.* in meta
a106 = sorted([c for c in codes if c.startswith("A.1.06")])
print(f"\nA.1.06.* di meta: {len(a106)}")
for c in a106[:20]:
    print(f"  {c}")
