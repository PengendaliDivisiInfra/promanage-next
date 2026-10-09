# Template Import — ProManage

Panduan singkat untuk 3 jenis import di ProManage.

---

## 1. Import AHSP

**Lokasi:** `/calculator` (Working Copy) atau `/settings/master-ahsp` (Master)

**Format:** CSV — 11 kolom

| Kolom | Wajib | Keterangan |
|-------|-------|------------|
| ahsp_code | ✅ | Kode unik AHSP |
| description | ✅ | Deskripsi pekerjaan |
| unit | ✅ | Satuan (m3, kg, ls, dll) |
| sda_category | ⬜ | Kode kategori SDA (mis. SDA-01) |
| overhead_pct | ⬜ | Default 10 |
| smkk_pct | ⬜ | Default 0 |
| component_type | ✅ | `Upah` / `Bahan` / `Alat` / `INFORMATIONAL` |
| hsd_code | ✅* | *Wajib kecuali INFORMATIONAL |
| coefficient | ✅ | Angka > 0 |
| estimated | ⬜ | `true` / `false` |
| estimated_from | ⬜ | Free text (kalau estimated=true) |

**Aturan:** 1 AHSP = N baris. Semua baris dengan `ahsp_code` sama = 1 AHSP dengan N komponen. Kolom `description`, `unit`, `sda_category`, `overhead_pct`, `smkk_pct` harus **sama** untuk setiap baris.

---

## 2. Import Task

**Lokasi:** `/tasks`

**Format:** CSV/XLSX — header fleksibel (case-insensitive)

| Kolom | Alias yang Diterima | Wajib |
|-------|---------------------|-------|
| ID | `id`, `taskid`, `kode`, `code` | ✅ |
| WBS | `wbs`, `wbs code` | ⬜ |
| OutlineLevel | `outlinelevel`, `level` | ⬜ (auto dari WBS dots) |
| Task Name | `name`, `nama`, `uraian` | ✅ |
| Duration | `duration`, `dur`, `durasi` | ⬜ |
| Start | `start`, `start date`, `tanggal mulai` | ⬜ |
| Finish | `finish`, `end`, `tanggal selesai` | ⬜ |
| Progress | `progress`, `%`, `persen` | ⬜ |
| Priority | `priority`, `prioritas` | ⬜ |
| Tags | `tags`, `label` | ⬜ |
| Assignee | `assignee`, `pic`, `penanggung jawab` | ⬜ |
| Cost | `cost`, `biaya`, `budget` | ⬜ |
| ActualCost | `actual cost`, `realisasi` | ⬜ |
| Milestone | `milestone`, `ms` | ⬜ (isi `Yes`/`No`) |
| Notes | `notes`, `catatan`, `keterangan` | ⬜ |

**Format tanggal:** ISO `2026-04-27`, atau Indonesia `27 Apr 2026`, atau Excel serial number.

**Format angka:** Indonesia `1.234.567,89` atau Inggris `1234567.89`.

---

## 3. Import RAB

**Lokasi:** `/tasks` (tombol "Import RAB")

**Format:** XLSX — struktur kolom spesifik

Layout kolom (1-indexed):

| Kolom | Isi |
|-------|-----|
| A | AHSP Code atau WBS dengan dots (mis. `1.1.2`) |
| B | No (angka, harus > 0) |
| C | Uraian pekerjaan |
| D | (alternatif lokasi Uraian kalau C kosong) |
| E | (kosong) |
| F | Satuan |
| G | Volume |
| H | Harga Satuan |
| I | Pajak % (mis. 11) |
| J | Harga + Pajak |
| K | Jumlah Harga (Volume × Harga+Pajak) |

**Header row:** Wajib ada minimal 1 baris dalam 30 baris pertama yang mengandung: `No`, `Uraian`, `Satuan`, `Volume` (atau `Harga`).

**Baris footer** (mengandung "Jumlah Harga", "Dibulatkan", "Terbilang", "PPN", tanda tangan) otomatis di-skip.

---

## Catatan Encoding

Semua CSV file ditulis dengan **UTF-8 tanpa BOM**. Kalau buka di Excel dan lihat karakter aneh:
- Buka via **Data → From Text/CSV** (Excel modern), atau
- Import sebagai UTF-8 di Excel legacy, atau
- Upload langsung ke ProManage (parser handle UTF-8 dengan benar)

---

*Dokumen ini auto-generated. Hubungi tim dev untuk update.*