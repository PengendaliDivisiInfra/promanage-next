"""Parser Lampiran IV v4.2 - fix RE_AHSP anchor + To. prefix."""
import re, csv
from pypdf import PdfReader

PDF = "scripts/data/Lampiran_IV_SE_47_2026_AHSP_SDA.pdf"
OUT = "scripts/data/ahsp-from-table-v5.csv"
START_PAGE = 280
END_PAGE = 1689

# FIX 1: tambah ^ anchor
RE_AHSP = re.compile(
    r"^([A-Z]\.\d+(?:\.[a-z0-9]+)+)\s+"
    r"(?:(?:\d+)\s+)?"
    r"(?:(?:m3|m2|m|kg|bh|unit|LS|batang|lembar|titik|jam|hari|set|pohon|mm|cm|Buah|Per)\s+)?"
    r"([A-Z(][^\n]{2,300})"
)

RE_SECTION = re.compile(
    r"^([ABC])\.?\s+(Tenaga\s+Kerja|Bahan|Peralatan)\b",
    re.IGNORECASE
)

# FIX 2: [LMET]o? untuk handle To.X
RE_COMP = re.compile(
    r"^(\d+)\s+"
    r"(.+?)\s+"
    r"([LMET]o?\.\d+(?:\.[a-z0-9]+)*)\s+"
    r"([A-Za-z][A-Za-z0-9/.]*)\s+"
    r"(\d+[.,]\d{2,6})"
    r"(?:\s+([\d.,]+))?"
    r"(?:\s+([\d.,]+))?"
    r"\s*$"
)

MAP_KAT = {"A": "Tenaga Kerja", "B": "Bahan", "C": "Peralatan"}

def infer_type(k):
    if k.startswith("L."): return "Upah"
    if k.startswith("M."): return "Bahan"
    if k.startswith("E."): return "Alat"
    if k.startswith("T."): return "Upah"
    if k.startswith("To."): return "Bahan"
    return "Alat"

def infer_sda_category(kode):
    m = re.match(r"^[A-Z]\.(\d+)\.(\d+)", kode)
    if not m: return "SDA-01"
    return "SDA-" + m.group(1).zfill(2)

def parse_num(s):
    if not s: return None
    try:
        return float(s.replace(".", "").replace(",", "."))
    except ValueError:
        return None

def preprocess_page_text(txt):
    lines = txt.split("\n")
    merged = []
    for ln in lines:
        ln = ln.strip()
        if not ln: continue
        if re.match(r"^(\d+\s|[A-Z]\.\d|A\s+Tenaga|B\s+Bahan|C\s+Peralatan|No\.|Jumlah)", ln):
            merged.append(ln)
        else:
            if merged:
                merged[-1] += " " + ln
            else:
                merged.append(ln)
    return "\n".join(merged)

def parse(start, end):
    reader = PdfReader(PDF)
    rows = []
    cur = {"kode": None, "desc": None, "unit": None, "kat": None}
    for i in range(start - 1, min(end, len(reader.pages))):
        raw = reader.pages[i].extract_text() or ""
        txt = preprocess_page_text(raw)
        for line in txt.split("\n"):
            line = line.strip()
            if not line: continue

            ms = RE_SECTION.match(line)
            if ms:
                cur["kat"] = MAP_KAT[ms.group(1).upper()]
                continue

            mc = RE_COMP.match(line)
            if mc and cur["kode"] and cur["kat"]:
                _, uraian, kode_komp, satuan, koef, harga, jumlah = mc.groups()
                koef_f = parse_num(koef)
                if koef_f is None or koef_f <= 0 or koef_f > 1000:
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
                    "hsd_description": uraian.strip()[:200],
                    "hsd_unit": satuan,
                    "coefficient": koef_f,
                    "harga_satuan": parse_num(harga),
                    "jumlah_harga": parse_num(jumlah),
                })
                continue

            # FIX 1: pakai .match() (anchor ^ implicit)
            ma = RE_AHSP.match(line)
            if ma:
                cur["kode"] = ma.group(1)
                cur["desc"] = ma.group(2)[:300]
                cur["kat"] = None

    return rows

def main():
    rows = parse(START_PAGE, END_PAGE)
    print("Total rows: " + str(len(rows)))
    print("Unique AHSP: " + str(len(set(r["ahsp_code"] for r in rows))))
    with_price = sum(1 for r in rows if r["harga_satuan"] is not None)
    print("Rows with harga_satuan: " + str(with_price))
    fields = ["ahsp_code","description","unit","sda_category","overhead_pct",
              "smkk_pct","component_type","hsd_code","hsd_description","hsd_unit",
              "coefficient","harga_satuan","jumlah_harga"]
    with open(OUT, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print("Wrote " + OUT)

if __name__ == "__main__":
    main()
