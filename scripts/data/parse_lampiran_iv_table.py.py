"""
Parser tabel AHSP Lampiran IV SE 47/2026 Bidang SDA.
Target: kode yang belum ada di sheet Koefisien (382 missing).
Output: CSV long-format kompatibel dengan ahsp-se47-2026.csv
"""
import re
import csv
from pypdf import PdfReader

PDF = "scripts/data/Lampiran_IV_SE_47_2026_AHSP_SDA.pdf"
OUT = "scripts/data/ahsp-from-table.csv"

# Range halaman tabel (dari page-scan: tabel mulai ~790)
START_PAGE = 780
END_PAGE = 1689

# Header AHSP: A.3.07.2b.13 1 m3 Pasangan batu 650 kg - 800 kg
RE_AHSP = re.compile(
    r"([A-Z]\.\d+(?:\.\d+)*[a-z0-9]*)\s+"        # kode AHSP
    r"\d+\s+"                                     # nomor item
    r"(m3|m2|m|kg|bh|unit|LS|batang|lembar|titik|jam|hari|set|pohon|mm|cm|Buah|Per)\s+"
    r"(.+)"                                       # deskripsi (bisa multiline, digabung)
)

# Section: "A Tenaga Kerja" / "B Bahan" / "C Peralatan"
RE_SECTION = re.compile(r"^([ABC])\s+(Tenaga\s+Kerja|Bahan|Peralatan)\b", re.IGNORECASE)

# Komponen: "1 Pekerja L.01 OJ 0,08935 21.428,57 1.914,73"
#            nomor  uraian  kode  satuan koefisien [harga] [jumlah]
RE_COMP = re.compile(
    r"^(\d+)\s+"                                  # nomor
    r"(.+?)\s+"                                   # uraian (non-greedy)
    r"([LMET]\.\d+(?:[.\w]+)?)\s+"               # kode komponen
    r"([A-Za-z][A-Za-z0-9/³².]*)\s+"             # satuan
    r"(\d+[.,]\d+)"                              # koefisien
    r"(?:\s+[\d.,]+)?"                           # harga satuan (opsional)
    r"(?:\s+[\d.,]+)?"                           # jumlah harga (opsional)
    r"\s*$"
)

MAP_KAT = {"A": "Tenaga Kerja", "B": "Bahan", "C": "Peralatan"}

def infer_type(kode_komp: str) -> str:
    if kode_komp.startswith("L."): return "Upah"
    if kode_komp.startswith("M."): return "Bahan"
    if kode_komp.startswith("E."): return "Alat"
    if kode_komp.startswith("T."): return "Upah"
    return "Alat"

def infer_sda_category(kode: str) -> str:
    m = re.match(r"^[A-Z]\.(\d+)\.(\d+)", kode)
    if not m: return "SDA-01"
    return f"SDA-{m.group(1).zfill(2)}"

def preprocess_page_text(txt: str) -> str:
    """Gabung line wrap: jika baris tidak diawali pola known, gabung ke sebelumnya."""
    lines = txt.split("\n")
    merged = []
    for ln in lines:
        ln = ln.strip()
        if not ln: continue
        # Jika baris diawali nomor atau kode AHSP atau section → new line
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
    pages_ok = 0

    for i in range(start - 1, min(end, len(reader.pages))):
        raw = reader.pages[i].extract_text() or ""
        txt = preprocess_page_text(raw)

        for line in txt.split("\n"):
            line = line.strip()
            if not line:
                continue

            # 1) Section header?
            ms = RE_SECTION.match(line)
            if ms:
                cur["kat"] = MAP_KAT[ms.group(1).upper()]
                continue

            # 2) Komponen? (cek dulu, karena lebih spesifik)
            mc = RE_COMP.match(line)
            if mc and cur["kode"] and cur["kat"]:
                _, uraian, kode_komp, satuan, koef = mc.groups()
                try:
                    koef_f = float(koef.replace(",", "."))
                except ValueError:
                    continue
                if koef_f <= 0:
                    continue
                rows.append({
                    "ahsp_code": cur["kode"],
                    "description": cur["desc"],
                    "unit": cur["unit"],
                    "sda_category": infer_sda_category(cur["kode"]),
                    "overhead_pct": 15,
                    "smkk_pct": 0,
                    "component_type": infer_type(kode_komp),
                    "hsd_code": kode_komp,
                    "coefficient": koef_f,
                })
                continue

            # 3) AHSP header? (paling akhir karena paling general)
            ma = RE_AHSP.search(line)
            if ma and not line.startswith("Jumlah"):
                cur["kode"] = ma.group(1)
                cur["unit"] = ma.group(2)
                cur["desc"] = ma.group(3)[:300]
                cur["kat"] = None  # reset
                pages_ok += 1

    return rows

def main():
    rows = parse(START_PAGE, END_PAGE)
    uniq = sorted(set(r["ahsp_code"] for r in rows))
    print(f"Parsed {len(rows)} component rows")
    print(f"Unique AHSP: {len(uniq)}")
    print(f"Sample kode: {uniq[:10]}")
    if uniq:
        print(f"Sample last: {uniq[-10:]}")

    fields = ["ahsp_code","description","unit","sda_category","overhead_pct",
              "smkk_pct","component_type","hsd_code","coefficient"]
    with open(OUT, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print(f"Wrote {OUT}")

if __name__ == "__main__":
    main()