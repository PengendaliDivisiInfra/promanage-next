from pypdf import PdfReader
r = PdfReader('scripts/data/Lampiran_IV_SE_47_2026_AHSP_SDA.pdf')
txt = r.pages[333].extract_text() or ''
print(txt)
