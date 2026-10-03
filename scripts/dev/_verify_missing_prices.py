import pandas as pd
v5 = pd.read_csv("scripts/data/ahsp-from-table-v5.csv")
for code in ["M.77.d", "M.04.a.3", "M.52.d", "M.73.a"]:
    hits = v5[v5["hsd_code"] == code]
    print(f"{code}: {len(hits)} rows, with_price={hits['harga_satuan'].notna().sum()}")
    if len(hits) and hits['harga_satuan'].notna().sum() == 0:
        # show sample line
        print(f"  Sample: {hits.iloc[0][['ahsp_code','hsd_description','coefficient']].to_dict()}")
