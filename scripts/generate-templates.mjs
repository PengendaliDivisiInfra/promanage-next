#!/usr/bin/env node
/**
 * Generate import templates for ProManage
 * Output: public/templates/*.xlsx + *.csv
 * Run: node scripts/generate-templates.mjs
 */

import * as XLSX from 'xlsx';
import { mkdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'public', 'templates');
mkdirSync(OUT, { recursive: true });

// ============================================================
// AHSP
// ============================================================
const AHSP_HEADERS = [
  'ahsp_code','description','unit','sda_category','overhead_pct','smkk_pct',
  'component_type','hsd_code','coefficient','harsat','estimated','estimated_from',
];

const AHSP_EXAMPLE = [
  AHSP_HEADERS,
  ['A.2.1','Pembersihan lahan dan pohon','m2','SDA-01',10,0,'Upah','L.01',0.05,157000,'false',''],
  ['A.2.1','Pembersihan lahan dan pohon','m2','SDA-01',10,0,'Alat','E.15',0.002,110000,'false',''],
  ['A.2.2','Galian tanah biasa sedalam 1m','m3','SDA-01',10,0,'Upah','L.01',0.65,157000,'false',''],
  ['A.2.2','Galian tanah biasa sedalam 1m','m3','SDA-01',10,0,'Alat','E.11',0.01,110000,'false',''],
  ['A.2.3','Urugan pasir bawah pondasi','m3','SDA-01',10,0,'Bahan','M.02',1.05,180000,'false',''],
  ['A.2.3','Urugan pasir bawah pondasi','m3','SDA-01',10,0,'Upah','L.01',0.3,157000,'false',''],
  ['X.99','Survey dan pengukuran awal','lumpsum','SDA-01',5,0,'INFORMATIONAL','',0,0,0,'true','Estimasi internal'],
];

// ============================================================
// TASK
// ============================================================
const TASK_HEADERS = [
  'ID','WBS','OutlineLevel','Task Name','Duration','Start','Finish','Progress',
  'Priority','Tags','Assignee','Cost','ActualCost','Milestone','Notes',
];

const TASK_EXAMPLE = [
  TASK_HEADERS,
  ['T1','1',1,'Pekerjaan Persiapan',30,'2026-04-27','2026-05-26',0,'high','','',50000000,0,'No','Summary'],
  ['T2','1.1',2,'Mobilisasi dan demobilisasi',14,'2026-04-27','2026-05-10',100,'medium','','Budi',25000000,25000000,'No',''],
  ['T3','1.2',2,'Pembersihan lahan',10,'2026-05-11','2026-05-20',50,'medium','','Andi',15000000,7000000,'No',''],
  ['T4','1.3',2,'Direksi dan administrasi',30,'2026-04-27','2026-05-26',0,'low','','Siti',10000000,0,'No',''],
  ['T5','1.3.1',3,'Laporan mingguan',30,'2026-04-27','2026-05-26',0,'low','','Siti',0,0,'No',''],
  ['T6','2',1,'Pekerjaan Tanah',45,'2026-05-27','2026-07-10',0,'high','','',120000000,0,'No','Summary'],
  ['T7','2.1',2,'Galian tanah pondasi',20,'2026-05-27','2026-06-15',0,'high','','Andi',60000000,0,'No',''],
  ['T8','2.2',2,'Urugan dan pemadatan',15,'2026-06-16','2026-06-30',0,'medium','','Andi',40000000,0,'No',''],
  ['T9','2.3',2,'Buang tanah sisa',10,'2026-07-01','2026-07-10',0,'low','','Andi',20000000,0,'No',''],
  ['T10','3',1,'Pondasi',60,'2026-07-11','2026-09-08',0,'high','','',300000000,0,'No','Summary'],
  ['T11','3.1',2,'Pondasi batu kali',30,'2026-07-11','2026-08-09',0,'high','','Joko',150000000,0,'No',''],
  ['T12','3.2',2,'Pondasi telapak beton',30,'2026-08-10','2026-09-08',0,'high','','Joko',150000000,0,'No',''],
  ['T13','MS1','', 'Milestone: Pondasi Selesai',0,'2026-09-08','2026-09-08',0,'high','','',0,0,'Yes','Milestone kritis'],
];

// ============================================================
// RAB (parser expects columns at specific indices)
// A=AHSP, B=No, C=Uraian, D=blank, E=blank, F=Satuan, G=Volume,
// H=Harga Satuan, I=Pajak%, J=Harga+Pajak, K=Jumlah Harga
// ============================================================
const RAB_HEADER_ROW = ['AHSP Code','No','Uraian','','','Satuan','Volume','Harga Satuan','Pajak %','Harga + Pajak','Jumlah Harga'];

const RAB_EXAMPLE = [
  ['RAB PROYEK - Contoh Import','','','','','','','','','',''],
  RAB_HEADER_ROW,
  ['','1','Pekerjaan Persiapan','','','ls',1,25000000,11,27750000,27750000],
  ['','1.1','Mobilisasi','','','ls',1,10000000,11,11100000,11100000],
  ['','1.2','Pembersihan lahan','','','m2',500,30000,11,33300,16650000],
  ['','2','Pekerjaan Tanah','','','','','','','',''],
  ['','2.1','Galian tanah biasa','','','m3',150,75000,11,83250,12487500],
  ['','2.2','Urugan pasir','','','m3',50,120000,11,133200,6660000],
];

// ============================================================
// HELPERS
// ============================================================
function writeXlsx(path, rows) {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  // Auto width
  const colWidths = [];
  const maxCols = Math.max(...rows.map(r => r.length));
  for (let i = 0; i < maxCols; i++) {
    const max = Math.max(...rows.map(r => String(r[i] || '').length));
    colWidths.push({ wch: Math.min(50, Math.max(10, max + 2)) });
  }
  ws['!cols'] = colWidths;
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, path);
}

function writeCsv(path, rows) {
  const csv = rows.map(row =>
    row.map(cell => {
      const s = String(cell == null ? '' : cell);
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    }).join(',')
  ).join('\n') + '\n';
  writeFileSync(path, '\uFEFF' + csv, 'utf8'); // with BOM for Excel compat
}

// ============================================================
// GENERATE
// ============================================================
const files = [
  // AHSP
  { name: 'ahsp-template', rows: [AHSP_HEADERS],            kind: 'both' },
  { name: 'ahsp-example',  rows: AHSP_EXAMPLE,              kind: 'both' },
  // TASK
  { name: 'task-template', rows: [TASK_HEADERS],            kind: 'both' },
  { name: 'task-example',  rows: TASK_EXAMPLE,              kind: 'both' },
  // RAB
  { name: 'rab-template',  rows: [['RAB PROYEK - Template'], RAB_HEADER_ROW], kind: 'both' },
  { name: 'rab-example',   rows: RAB_EXAMPLE,               kind: 'both' },
];

// ============================================================
// AHSP PUPR FORMAT
// ============================================================
const PUPR_TEMPLATE = [
  ['Kode Analisa', ''],
  ['Nama Pekerjaan', ''],
  ['Satuan', ''],
  ['', ''],
  ['No.', 'Komponen', 'Satuan', 'Koefisien', 'Harga Satuan', 'Jumlah Harga'],
  ['', 'A. TENAGA', '', '', '', ''],
  [1, 'Pekerja', 'OH', 1.3636, 157000, 214085.20],
  [2, 'Tukang', 'OH', 0.6818, 160000, 109088.00],
  [3, 'Mandor', 'OH', 0.1364, 175000, 23863.00],
  ['', 'JUMLAH HARGA TENAGA', '', '', '', 347036.20],
  ['', 'B. BAHAN', '', '', '', ''],
  [1, 'Batu belah', 'm3', 1.2, 350000, 420000.00],
  [2, 'Pasir pasang', 'm3', 0.52, 360000, 187200.00],
  [3, 'Semen PC', 'kg', 163, 1450, 236350.00],
  ['', 'JUMLAH HARGA BAHAN', '', '', '', 843550.00],
  ['', 'C. PERALATAN', '', '', '', ''],
  [1, 'Concrete mixer', 'hari', 0.0345, 110000, 3795.00],
  ['', 'JUMLAH HARGA PERALATAN', '', '', '', 3795.00],
  ['', 'D. JUMLAH HARGA TENAGA, BAHAN DAN PERALATAN (A + B + C)', '', '', '', 1194381.20],
  ['', 'E. Biaya Umum', '', 0.03, '', 35831.44],
  ['', 'Keuntungan', '', 0.07, '', 83606.68],
  ['', 'F. HARGA SATUAN PEKERJAAN (D + E)', '', '', '', 1313819.00],
  ['', ''],
];

const PUPR_EXAMPLE = [
  ['Kode Analisa', 'A.3.1.1.a.1.b'],
  ['Nama Pekerjaan', '1m3 Pas. Batu Belah dengan Mortar tipe N (5,2 MPa), Semi Mekanis'],
  ['Satuan', 'm3'],
  ['', ''],
  ['No.', 'Komponen', 'Satuan', 'Koefisien', 'Harga Satuan', 'Jumlah Harga'],
  ['', 'A. TENAGA', '', '', '', ''],
  [1, 'Pekerja', 'OH', 1.3636, 157000, 214085.20],
  [2, 'Tukang', 'OH', 0.6818, 160000, 109088.00],
  [3, 'Mandor', 'OH', 0.1364, 175000, 23863.00],
  ['', 'JUMLAH HARGA TENAGA', '', '', '', 347036.20],
  ['', 'B. BAHAN', '', '', '', ''],
  [1, 'Batu belah', 'm3', 1.2, 350000, 420000.00],
  [2, 'Pasir pasang', 'm3', 0.52, 360000, 187200.00],
  [3, 'Semen PC', 'kg', 163, 1450, 236350.00],
  ['', 'JUMLAH HARGA BAHAN', '', '', '', 843550.00],
  ['', 'C. PERALATAN', '', '', '', ''],
  [1, 'Concrete mixer', 'hari', 0.0345, 110000, 3795.00],
  ['', 'JUMLAH HARGA PERALATAN', '', '', '', 3795.00],
  ['', 'D. JUMLAH HARGA TENAGA, BAHAN DAN PERALATAN (A + B + C)', '', '', '', 1194381.20],
  ['', 'E. Biaya Umum', '', 0.03, '', 35831.44],
  ['', 'Keuntungan', '', 0.07, '', 83606.68],
  ['', 'F. HARGA SATUAN PEKERJAAN (D + E)', '', '', '', 1313819.00],
  ['', ''],
  ['Kode Analisa', 'A.3.1.1.b.1'],
  ['Nama Pekerjaan', '1m3 Pas. Batu Belah dengan Mortar tipe N (5,2 MPa), Manual'],
  ['Satuan', 'm3'],
  ['', ''],
  ['No.', 'Komponen', 'Satuan', 'Koefisien', 'Harga Satuan', 'Jumlah Harga'],
  ['', 'A. TENAGA', '', '', '', ''],
  [1, 'Pekerja', 'OH', 1.5, 157000, 235500.00],
  [2, 'Mandor', 'OH', 0.15, 175000, 26250.00],
  ['', 'JUMLAH HARGA TENAGA', '', '', '', 261750.00],
  ['', 'B. BAHAN', '', '', '', ''],
  [1, 'Batu belah', 'm3', 1.2, 350000, 420000.00],
  [2, 'Pasir pasang', 'm3', 0.52, 360000, 187200.00],
  [3, 'Semen PC', 'kg', 163, 1450, 236350.00],
  ['', 'JUMLAH HARGA BAHAN', '', '', '', 843550.00],
  ['', 'C. PERALATAN', '', '', '', ''],
  ['', 'JUMLAH HARGA PERALATAN', '', '', '', 0],
  ['', 'D. JUMLAH HARGA TENAGA, BAHAN DAN PERALATAN (A + B + C)', '', '', '', 1105300.00],
  ['', 'E. Biaya Umum', '', 0.03, '', 33159.00],
  ['', 'Keuntungan', '', 0.07, '', 77371.00],
  ['', 'F. HARGA SATUAN PEKERJAAN (D + E)', '', '', '', 1215830.00],
  ['', ''],
];

const PUPR_FILES = [
  { name: 'ahsp-pupr-template', rows: PUPR_TEMPLATE },
  { name: 'ahsp-pupr-example',  rows: PUPR_EXAMPLE },
];

let written = 0;
for (const f of [...files, ...PUPR_FILES.map(p => ({...p, kind: 'both'}))]) {
  if (f.kind === 'both' || f.kind === 'xlsx') {
    writeXlsx(join(OUT, f.name + '.xlsx'), f.rows);
    written++;
  }
  if (f.kind === 'both' || f.kind === 'csv') {
    writeCsv(join(OUT, f.name + '.csv'), f.rows);
    written++;
  }
}

console.log(`OK ${written} files written to public/templates/`);