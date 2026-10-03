from pypdf import PdfReader
r = PdfReader('scripts/data/Lampiran_IV_SE_47_2026_AHSP_SDA.pdf')
targets = ['M.77.d', 'M.04.a.3', 'M.52.d', 'M.73.a', 'M.52.c', 'M.77.c', 'M.125.d', 'M.149', 'To.18', 'M.142.c', 'M.136.a']
for t in targets:
    hits = []
    for i in range(len(r.pages)):
        if t in (r.pages[i].extract_text() or ''):
            hits.append(i)
    # Filter: exclude TOC pages (< 20)
    content_pages = [h for h in hits if h > 20]
    print(f'{t}: total={len(hits)}, content={content_pages[:5]}')
