from pypdf import PdfReader
r = PdfReader('scripts/data/Lampiran_IV_SE_47_2026_AHSP_SDA.pdf')
for i in [336, 337, 723, 724]:
    print(f"===== pypdf {i} (pdf~{i+281}) =====")
    txt = r.pages[i].extract_text() or ""
    for line in txt.split("\n")[:50]:
        if line.strip():
            print(repr(line[:150]))
    print()
