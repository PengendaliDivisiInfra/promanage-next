from pypdf import PdfReader
import re

r = PdfReader("scripts/data/Lampiran_IV_SE_47_2026_AHSP_SDA.pdf")
txt = r.pages[723].extract_text()
lines = txt.split("\n")

RE_AHSP = re.compile(r"([A-Z]\.\d+(?:\.[a-z0-9]+)+)\s+(?:(?:\d+)\s+)?(?:(?:m3|m2|m|kg|bh|unit|LS|batang|lembar|titik|jam|hari|set|pohon|mm|cm|Buah|Per)\s+)?([A-Z(][^\n]{2,300})")
RE_SECTION = re.compile(r"^([ABC])\.?\s+(Tenaga\s+Kerja|Bahan|Peralatan)\b", re.IGNORECASE)
RE_COMP = re.compile(r"^(\d+)\s+(.+?)\s+([LMET]\.\d+(?:\.[a-z0-9]+)*)\s+([A-Za-z][A-Za-z0-9/.]*)\s+(\d+[.,]\d{2,6})(?:\s+([\d.,]+))?(?:\s+([\d.,]+))?\s*$")

print(f"Total lines on page 723: {len(lines)}")
print()
cur_kode = None
for i, ln in enumerate(lines):
    ln_s = ln.strip()
    if not ln_s: continue
    ma = RE_AHSP.search(ln_s)
    if ma:
        cur_kode = ma.group(1)
        print(f"[{i:3d}] AHSP  -> {cur_kode!r} (line: {ln_s[:60]!r})")
        continue
    ms = RE_SECTION.match(ln_s)
    if ms:
        print(f"[{i:3d}] SEC   -> {ms.group(1)} {ms.group(2)}")
        continue
    mc = RE_COMP.match(ln_s)
    if mc:
        print(f"[{i:3d}] COMP  -> hsd={mc.group(3)!r} cur_kode={cur_kode!r} (line: {ln_s[:80]!r})")
        continue
    # Show lines with M.14 etc that didn't match
    if any(c in ln_s for c in ['M.142', 'M.125', 'M.149', 'To.18']):
        print(f"[{i:3d}] ???   -> RAW: {ln_s!r}")
