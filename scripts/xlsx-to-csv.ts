// scripts/xlsx-to-csv.ts
// Konversi AHSP_SDA_2026_SE47_LENGKAP.xlsx → CSV long-format
// AHSP tanpa komponen tetap ditulis (component fields kosong).
// Usage: pnpm tsx scripts/xlsx-to-csv.ts <input.xlsx> <output.csv>

import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

const SRC = process.argv[2] ?? 'scripts/data/AHSP_SDA_2026_SE47_LENGKAP.xlsx';
const OUT = process.argv[3] ?? 'scripts/data/ahsp-se47-2026.csv';

const OVERHEAD_DEFAULT = 10;   // % — silakan ubah sesuai keputusan
const SMKK_DEFAULT     = 0;    // %
const SDA_DEFAULT      = 'SDA-01';

if (!fs.existsSync(SRC)) {
  console.error(`❌ Input file not found: ${SRC}`);
  process.exit(1);
}

const wb = XLSX.readFile(SRC);

const daftarRows = XLSX.utils.sheet_to_json(wb.Sheets['Daftar AHSP'] ?? wb.Sheets[wb.SheetNames[0]], { defval: '' }) as any[];
const koefRows   = XLSX.utils.sheet_to_json(wb.Sheets['Koefisien']   ?? wb.Sheets[wb.SheetNames[1]], { defval: '' }) as any[];

console.log(`Loaded: ${daftarRows.length} daftar rows, ${koefRows.length} koefisien rows`);

// ---- master AHSP: kode → { desc, unit }
type Meta = { desc: string; unit: string };
const meta = new Map<string, Meta>();
for (const r of daftarRows) {
  const kode = String(r['Kode'] ?? '').trim();
  if (!kode) continue;
  meta.set(kode, {
    desc: String(r['Item Pekerjaan'] ?? '').trim(),
    unit: String(r['Satuan'] ?? '').trim(),
  });
}
console.log(`Built meta lookup: ${meta.size} AHSP codes`);

// ---- map component type
function mapCompType(t: string): 'Upah' | 'Bahan' | 'Alat' | null {
  const s = t.toLowerCase().trim();
  if (s.includes('tenaga') || s.includes('upah')) return 'Upah';
  if (s.includes('bahan')) return 'Bahan';
  if (s.includes('peralatan') || s.includes('alat')) return 'Alat';
  return null;
}

function esc(s: string): string {
  if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

// ---- Parse components from Koefisien sheet
type Comp = { compType: 'Upah'|'Bahan'|'Alat'; hsdCode: string; coef: number };
const compsByAhsp = new Map<string, Comp[]>();
let skippedKoef = 0;

for (const r of koefRows) {
  const kode = String(r['Kode'] ?? '').trim();
  if (!kode) { skippedKoef++; continue; }

  const compType = mapCompType(String(r['Kategori TK/Bahan/Alat'] ?? ''));
  const hsdCode  = String(r['Kode Komponen'] ?? '').trim();
  const coef     = Number(String(r['Koefisien'] ?? '').replace(',', '.'));

  if (!compType || !hsdCode || !isFinite(coef) || coef <= 0) { skippedKoef++; continue; }

  const arr = compsByAhsp.get(kode) ?? [];
  const key = `${hsdCode}::${compType}`;
  if (arr.some(c => `${c.hsdCode}::${c.compType}` === key)) { skippedKoef++; continue; }
  arr.push({ compType, hsdCode, coef });
  compsByAhsp.set(kode, arr);
}

console.log(`Components: ${compsByAhsp.size} AHSP have at least 1 component; skipped ${skippedKoef} invalid rows`);

// ---- Build CSV
const HEADER = 'ahsp_code,description,unit,sda_category,overhead_pct,smkk_pct,component_type,hsd_code,coefficient';
const lines: string[] = [HEADER];

let ahspWithComp = 0;
let ahspWithoutComp = 0;

for (const [kode, m] of meta) {
  if (!m.desc) continue; // skip truly empty meta rows
  const comps = compsByAhsp.get(kode);

  if (comps && comps.length > 0) {
    ahspWithComp++;
    for (const c of comps) {
      lines.push([
        esc(kode), esc(m.desc), esc(m.unit), SDA_DEFAULT,
        String(OVERHEAD_DEFAULT), String(SMKK_DEFAULT),
        c.compType, esc(c.hsdCode), String(c.coef),
      ].join(','));
    }
  } else {
    // AHSP tanpa komponen — tetap tulis dengan component fields kosong
    ahspWithoutComp++;
    lines.push([
      esc(kode), esc(m.desc), esc(m.unit), SDA_DEFAULT,
      String(OVERHEAD_DEFAULT), String(SMKK_DEFAULT),
      '', '', '',
    ].join(','));
  }
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, lines.join('\n') + '\n', { encoding: 'utf8' });

console.log(`✅ Wrote ${lines.length - 1} CSV rows to ${OUT}`);
console.log(`   AHSP with components   : ${ahspWithComp}`);
console.log(`   AHSP without components: ${ahspWithoutComp}`);
console.log(`   Total AHSP             : ${ahspWithComp + ahspWithoutComp}`);