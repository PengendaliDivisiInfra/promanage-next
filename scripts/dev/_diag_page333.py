from pypdf import PdfReader
import re

RE = re.compile(
    r'([A-Z]\.\d+(?:\.[a-z0-9]+)+)\s+'
    r'(?:(?:\d+)\s+)?'
    r'(?:(?:m3|m2|m|kg|bh|unit|LS|batang|lembar|titik|jam|hari|set|pohon|mm|cm|Buah|Per)\s+)?'
    r'([A-Z(][^\n]{2,300})'
)

r = PdfReader('scripts/data/Lampiran_IV_SE_47_2026_AHSP_SDA.pdf')

for i in [331, 332, 333, 334, 335]:
    txt = r.pages[i].extract_text() or ''
    matches = [m[0] for m in RE.findall(txt)]
    has_tk = 'Tenaga Kerja' in txt
    has_bh = 'Bahan' in txt
    has_pr = 'Peralatan' in txt
    print(f'--- pypdf {i} ---')
    print(f'  RE_AHSP matches: {matches}')
    print(f'  has Tenaga Kerja: {has_tk}')
    print(f'  has Bahan: {has_bh}')
    print(f'  has Peralatan: {has_pr}')
