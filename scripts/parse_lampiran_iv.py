"""Parser Lampiran IV v4 - relaxed header, qty/unit optional."""
import re, csv
from pypdf import PdfReader

PDF = "scripts/data/Lampiran_IV_SE_47_2026_AHSP_SDA.pdf"
OUT = "scripts/data/ahsp-from-table.csv"
START_PAGE = 280
END_PAGE = 1689

RE_AHSP = re.compile(
    r"([A-Z]\.\d+(?:\.[a-z0-9]+)+)\s+"
    r"(?:(?:\d+)\s+)?"
    r"(?:(?:m3|m2|m|kg|bh|unit|LS|batang|lembar|titik|jam|hari|set|pohon|mm|cm|Buah|Per)\s+)?"
    r"([A-Z(][^\n]{2,300})"
)

RE_SECTION = re.compile(
    r"^([ABC])\.?\s+(Tenaga\s+Kerja|Bahan|Peralatan)\b",
    re.IGNORECASE
)

RE_COMP = re.compile(
    r"^(\d+)\s+"
    r"(.+?)\s+"
    r"([LMET]\.\d+(?:\.[a-z0-9]+)*)\s+"
    r"([A-Za-z][A-Za-z0-9/.]*)\s+"
    r"(\d+[.,]\d{2,6})"
    r"(?:\s+[\d.,]+)*"
    r"\s*$"
)

MAP_KAT = {"A": "Tenaga Kerja", "B": "Bahan", "C": "Peralatan"}

def infer_type(k):
    if k.startswith("L."): return "Upah"
    if k.startswith("M."): return "Bahan"
    if k.startswith("E."): return "Alat"
    if k.startswith("T."): return "Upah"
    return "Alat"

def infer_sda_category(kode):
    m = re.match(r"^[A-Z]\.(\d+)\.(\d+)", kode)
    if not m: return "SDA-01"
    return "SDA-" + m.group(1).zfill(2)

def clean_desc(s):
    s = re.sub(r"^\([A-Za-z]+\)\s*", "", s)
    return s.strip()[:300]

def is_parent_code(kode):
    # Parent code = tidak punya sub-level akhir berupa digit (mis. A.1.02.1a = parent, A.1.02.1a.1 = full)
    return bool(re.match(r"^[A-Z]\.\d+(?:\.\d+)*[a-z]?$", kode))

def parse(start, end):
    reader = PdfReader(PDF)
    rows = []
    cur = {"kode": None, "desc": None, "unit": None, "kat": None}
    ahsp_found = 0
    comp_found = 0
    for i in range(start - 1, min(end, len(reader.pages))):
        raw = reader.pages[i].extract_text() or ""
        for line in raw.split("\n"):
            line = line.strip()
            if not line: continue

            ms = RE_SECTION.match(line)
            if ms:
                cur["kat"] = MAP_KAT[ms.group(1).upper()]
                continue

            mc = RE_COMP.match(line)
            if mc and cur["kode"] and cur["kat"]:
                _, uraian, kode_komp, satuan, koef = mc.groups()
                try:
                    koef_f = float(koef.replace(",", "."))
                except ValueError:
                    continue
                if koef_f <= 0 or koef_f > 1000:
                    continue
                rows.append({
                    "ahsp_code": cur["kode"],
                    "description": cur["desc"],
                    "unit": cur["unit"] or "",
                    "sda_category": infer_sda_category(cur["kode"]),
                    "overhead_pct": 15,
                    "smkk_pct": 0,
                    "component_type": infer_type(kode_komp),
                    "hsd_code": kode_komp,
                    "coefficient": koef_f,
                })
                comp_found += 1
                continue

            ma = RE_AHSP.search(line)
            if ma:
                kode = ma.group(1)
                desc = clean_desc(ma.group(2))
                # Skip parent codes (hanya update kalau full code)
                if is_parent_code(kode):
                    # Jika tidak ada komponen setelahnya, kode ini tidak akan masuk output (aman)
                    cur["kode"] = kode
                    cur["desc"] = desc
                    cur["kat"] = None
                else:
                    cur["kode"] = kode
                    cur["desc"] = desc
                    cur["kat"] = None
                    ahsp_found += 1

    print("AHSP headers detected: " + str(ahsp_found))
    print("Component rows detected: " + str(comp_found))
    return rows

def main():
    rows = parse(START_PAGE, END_PAGE)
    uniq = sorted(set(r["ahsp_code"] for r in rows))
    print("Total component rows: " + str(len(rows)))
    print("Unique AHSP: " + str(len(uniq)))
    if uniq:
        print("Sample first: " + str(uniq[:10]))
        print("Sample last: " + str(uniq[-10:]))
    fields = ["ahsp_code","description","unit","sda_category","overhead_pct",
              "smkk_pct","component_type","hsd_code","coefficient"]
    with open(OUT, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print("Wrote " + OUT)

if __name__ == "__main__":
    main()
