-- ============================================================
-- Fase 8.b.2 - Enrich 30 HSD dari CSV v6
-- Update name + unit + base_price untuk placeholder HSD
-- ============================================================

-- Backup dulu
CREATE TABLE IF NOT EXISTS master_hsd_backup_20261004 AS
SELECT * FROM master_hsd WHERE is_master = TRUE;

-- ============================================================
-- UPDATE 30 HSD dari v6 (dengan cleanup mojibake)
-- ============================================================

-- UPah
UPDATE master_hsd SET
  name = 'Pekerja',
  unit = 'OJ',
  base_price = 21428.57
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'L.01' AND name = 'L.01';

UPDATE master_hsd SET
  name = 'Tukang',
  unit = 'OJ',
  base_price = 27142.86
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'L.02' AND name = 'L.02';

UPDATE master_hsd SET
  name = 'Kepala Tukang',
  unit = 'OH',
  base_price = 5500.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'L.03' AND name = 'L.03';

UPDATE master_hsd SET
  name = 'Mandor',
  unit = 'OJ',
  base_price = 32142.86
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'L.04' AND name = 'L.04';

UPDATE master_hsd SET
  name = 'Tukang Pompa',
  unit = 'OJ',
  base_price = 17857.14
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'L.16' AND name = 'L.16';

-- BAHAN
UPDATE master_hsd SET
  name = 'Koral',
  unit = 'm3',
  base_price = 148548.6
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.04.d.3' AND name = 'M.04.d.3';

UPDATE master_hsd SET
  name = 'Pasir Pasang',
  unit = 'm3',
  base_price = 120000.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.05.b.3' AND name = 'M.05.b.3';

UPDATE master_hsd SET
  name = 'Geotekstil benang besar',
  unit = 'Rol',
  base_price = 1450.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.132.aa' AND name = 'M.132.aa';

UPDATE master_hsd SET
  name = 'Geotextile Non-Woven',
  unit = 'm2',
  base_price = 75900.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.132.q' AND name = 'M.132.q';

UPDATE master_hsd SET
  name = 'PC (Semen)',
  unit = 'Kg',
  base_price = 1400.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.23' AND name = 'M.23';

UPDATE master_hsd SET
  name = 'Superplastizer',
  unit = 'Kg',
  base_price = 35000.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.24.b' AND name = 'M.24.b';

UPDATE master_hsd SET
  name = 'Batu kali/bulat/oval 1 kg - 3 kg',
  unit = 'm3',
  base_price = 162900.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.27.a' AND name = 'M.27.a';

UPDATE master_hsd SET
  name = 'Batu 3 kg - 5 kg',
  unit = 'm3',
  base_price = 156900.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.27.b' AND name = 'M.27.b';

UPDATE master_hsd SET
  name = 'Batu kali/bulat/oval 5 kg - 10 kg',
  unit = 'm3',
  base_price = 151000.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.27.c' AND name = 'M.27.c';

UPDATE master_hsd SET
  name = 'Batu kali/bulat/oval 10 kg - 30 kg',
  unit = 'm3',
  base_price = 146600.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.27.d' AND name = 'M.27.d';

UPDATE master_hsd SET
  name = 'Kaso 4/6 cm (Kelas 3)',
  unit = 'm3',
  base_price = 2100000.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.50.d' AND name = 'M.50.d';

UPDATE master_hsd SET
  name = 'Alat penyambung dolken/bambu 6 -< 8 cm',
  unit = 'Buah',
  base_price = 37500.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.56.a' AND name = 'M.56.a';

UPDATE master_hsd SET
  name = 'Alat penyambung dolken/bambu 8 -< 10 cm',
  unit = 'Buah',
  base_price = 50000.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.56.b' AND name = 'M.56.b';

UPDATE master_hsd SET
  name = 'Sepatu pancang dolken/bambu -< 20 cm',
  unit = 'Buah',
  base_price = 93750.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.56.f' AND name = 'M.56.f';

UPDATE master_hsd SET
  name = 'Alat penyambung kaso 5/7',
  unit = 'Buah',
  base_price = 33750.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.56.l' AND name = 'M.56.l';

UPDATE master_hsd SET
  name = 'Alat penyambung balok 8/12',
  unit = 'Buah',
  base_price = 93750.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.56.m' AND name = 'M.56.m';

UPDATE master_hsd SET
  name = 'Sepatu pancang dolken/bambu 18 -< 20 cm',
  unit = 'Buah',
  base_price = 82500.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.91.b' AND name = 'M.91.b';

UPDATE master_hsd SET
  name = 'Sepatu pancang dolken/bambu 8 -< 10 cm',
  unit = 'Buah',
  base_price = 45000.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.91.e' AND name = 'M.91.e';

UPDATE master_hsd SET
  name = 'Sepatu pancang dolken/bambu 6 -< 8 cm',
  unit = 'Buah',
  base_price = 26250.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.91.f' AND name = 'M.91.f';

UPDATE master_hsd SET
  name = 'Sepatu pancang kaso 5/7',
  unit = 'Buah',
  base_price = 25125.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.91.l' AND name = 'M.91.l';

UPDATE master_hsd SET
  name = 'Sepatu pancang kaso 5/7',
  unit = 'Buah',
  base_price = 25125.0
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'M.91.m' AND name = 'M.91.m';

-- ALAT
UPDATE master_hsd SET
  name = 'Bulldozer 155 HP',
  unit = 'Jam',
  base_price = 795315.02
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'E.07.c' AND name = 'E.07.c';

UPDATE master_hsd SET
  name = 'Dump truck 7 ton; Bak 6 m3; 130 HP (utk jarak 1 Km)',
  unit = 'Jam',
  base_price = 361712.18
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'E.13.c' AND name = 'E.13.c';

UPDATE master_hsd SET
  name = 'Excavator Std',
  unit = 'Jam',
  base_price = 235565.27
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'E.15.b' AND name = 'E.15.b';

UPDATE master_hsd SET
  name = 'Excavator (Std.); Bucket 0,90 m3; 155 HP; Dm 6,6m',
  unit = 'Jam',
  base_price = 562993.62
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'E.15.c' AND name = 'E.15.c';

UPDATE master_hsd SET
  name = 'Excavator PC-200',
  unit = 'Jam',
  base_price = 705851.85
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'E.15.e' AND name = 'E.15.e';

UPDATE master_hsd SET
  name = 'Generator (D): Genset 5 KW',
  unit = 'Jam',
  base_price = 49825.13
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'E.16.c' AND name = 'E.16.c';

UPDATE master_hsd SET
  name = 'Flaat Deck Truck 7 Ton; Bak 8m3; 120 HP',
  unit = 'Jam',
  base_price = 372097.42
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'E.20.b' AND name = 'E.20.b';

UPDATE master_hsd SET
  name = 'Beton Molen 0,75 m3 (10 HP)+Pengumpan bahan (5 HP)',
  unit = 'Jam',
  base_price = 54096.42
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'E.29.c' AND name = 'E.29.c';

UPDATE master_hsd SET
  name = 'Ponton-1, 10 - 15 Ton',
  unit = 'Jam',
  base_price = 283670.23
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'E.48.c' AND name = 'E.48.c';

UPDATE master_hsd SET
  name = 'Mesin Jahit (Pro) kain tipis-tebal/kulit; 0,40 KW',
  unit = 'Jam',
  base_price = 38970.71
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800' AND code = 'To.22.c' AND name = 'To.22.c';

-- ============================================================
-- Verify
-- ============================================================

SELECT 
  COUNT(*) FILTER (WHERE name = code) AS remaining_placeholder,
  COUNT(*) FILTER (WHERE name != code) AS enriched
FROM master_hsd
WHERE org_id = 'fbeeaae6-59f3-4187-a0be-2f4b5d1af800';