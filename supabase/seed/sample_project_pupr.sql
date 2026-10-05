-- ============================================================
-- Sample Project PUPR - Full seed
-- Pembangunan Bendung Gerak Way Sekampung
-- Untuk test semua fitur ProManage (EVM, Daily Target, dll)
-- ============================================================

BEGIN;

-- ============================================================
-- 1. AMBIL org_id dari owner (user existing)
-- ============================================================
DO $$
DECLARE
  v_org_id UUID;
  v_user_id UUID;
  v_project_id UUID;
BEGIN
  -- Ambil org_id + user_id dari profil
  SELECT p.org_id, p.id INTO v_org_id, v_user_id
  FROM public.profiles p
  WHERE p.email = 'engineeringf@gmail.com'
  LIMIT 1;

  IF v_org_id IS NULL THEN
    RAISE EXCEPTION 'Org tidak ditemukan untuk engineeringf@gmail.com';
  END IF;

  RAISE NOTICE 'Org: % | User: %', v_org_id, v_user_id;

  -- ============================================================
  -- 2. DELETE kalau ada (idempotent)
  -- ============================================================
  DELETE FROM public.daily_targets
  WHERE project_id IN (
    SELECT id FROM public.projects
    WHERE name = 'Pembangunan Bendung Gerak Way Sekampung'
  );

  DELETE FROM public.progress_history
  WHERE project_id IN (
    SELECT id FROM public.projects
    WHERE name = 'Pembangunan Bendung Gerak Way Sekampung'
  );

  DELETE FROM public.tasks
  WHERE project_id IN (
    SELECT id FROM public.projects
    WHERE name = 'Pembangunan Bendung Gerak Way Sekampung'
  );

  DELETE FROM public.project_calendar
  WHERE project_id IN (
    SELECT id FROM public.projects
    WHERE name = 'Pembangunan Bendung Gerak Way Sekampung'
  );

  DELETE FROM public.project_members
  WHERE project_id IN (
    SELECT id FROM public.projects
    WHERE name = 'Pembangunan Bendung Gerak Way Sekampung'
  );

  DELETE FROM public.projects
  WHERE name = 'Pembangunan Bendung Gerak Way Sekampung';

  -- ============================================================
  -- 3. INSERT project
  -- ============================================================
  INSERT INTO public.projects (
    org_id, name, location, contract_number, contract_date, sppmk_date,
    contract_value, owner_name, owner_address, owner_contact,
    company_name, company_address, company_phone, company_email,
    notes, created_by, work_hours_per_day, efficiency_factor, work_days_pattern
  ) VALUES (
    v_org_id,
    'Pembangunan Bendung Gerak Way Sekampung',
    'Kabupaten Pringsewu, Lampung',
    'HK.02.03/PJPA/LAMPUNG/2026-045',
    '2026-04-01',
    '2026-04-15',
    15800000000,
    'Balai Besar Wilayah Sungai Mesuji Sekampung',
    'Jl. Wolter Monginsidi No. 71, Bandar Lampung',
    '+62 721 1234567',
    'PT Karya Sumber Daya Nusantara',
    'Jl. Gatot Subroto No. 88, Jakarta Selatan',
    '+62 21 5566778',
    'admin@ksdn.co.id',
    'Sample project untuk test fitur ProManage - sesuai SE DJBK 47/2026',
    v_user_id,
    8.0, 0.85, 'mon-sat'
  ) RETURNING id INTO v_project_id;

  RAISE NOTICE 'Project ID: %', v_project_id;

  -- ============================================================
  -- 4. INSERT project member (owner)
  -- ============================================================
  INSERT INTO public.project_members (project_id, user_id, role)
  VALUES (v_project_id, v_user_id, 'owner');

  -- ============================================================
  -- 5. INSERT tasks (40 tasks - WBS hierarki)
  -- Format: (task_code, wbs, name, duration, start, finish, volume, unit, cost)
  -- ============================================================
  INSERT INTO public.tasks (
    project_id, task_code, wbs, name, duration_days,
    start_date, finish_date, volume, volume_unit, cost,
    progress_pct, priority, constraint_type, schedule_mode
  ) VALUES
  -- ========== LEVEL 1: SUMMARY ==========
  (v_project_id, 'T1',  '1',   'PEKERJAAN PERSIAPAN',               0, '2026-04-15', '2026-05-15', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T2',  '2',   'PEKERJAAN TANAH',                  0, '2026-05-01', '2026-06-30', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T3',  '3',   'PEKERJAAN PONDASI',                0, '2026-06-01', '2026-08-15', NULL, NULL, 0, 0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T4',  '4',   'PEKERJAAN BETON STRUKTUR',         0, '2026-07-15', '2026-10-15', NULL, NULL, 0, 0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T5',  '5',   'PEKERJAAN PINTU AIR',              0, '2026-10-01', '2026-11-30', NULL, NULL, 0, 0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T6',  '6',   'PEKERJAAN FINISHING',              0, '2026-11-01', '2026-12-10', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T7',  '7',   'PEKERJAAN MEKANIKAL & ELEKTRIKAL', 0, '2026-11-15', '2026-12-15', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T8',  '8',   'PEKERJAAN K3 & SMKK',              0, '2026-04-15', '2026-12-15', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),

  -- ========== LEVEL 2: SUB-SUMMARY ==========
  (v_project_id, 'T10', '1.1',  'Mobilisasi & Demobilisasi',        0, '2026-04-15', '2026-05-15', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T11', '1.2',  'Papan Nama & Dokumentasi',        0, '2026-04-15', '2026-04-30', NULL, NULL, 0, 0, 'low',    'ASAP', 'auto'),
  (v_project_id, 'T12', '1.3',  'Pengukuran & Uitzet',             0, '2026-04-20', '2026-05-10', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T20', '2.1',  'Galian Tanah',                    0, '2026-05-01', '2026-06-15', NULL, NULL, 0, 0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T21', '2.2',  'Urugan & Pemadatan',              0, '2026-06-01', '2026-06-30', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T30', '3.1',  'Pondasi Bore Pile',               0, '2026-06-01', '2026-07-20', NULL, NULL, 0, 0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T31', '3.2',  'Pile Cap & Sloof',                0, '2026-07-15', '2026-08-15', NULL, NULL, 0, 0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T40', '4.1',  'Kolom & Balok',                   0, '2026-07-15', '2026-09-30', NULL, NULL, 0, 0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T41', '4.2',  'Plat Lantai',                     0, '2026-09-01', '2026-10-15', NULL, NULL, 0, 0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T50', '5.1',  'Pintu Radial',                    0, '2026-10-01', '2026-11-15', NULL, NULL, 0, 0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T51', '5.2',  'Pintu Sorong',                    0, '2026-10-15', '2026-11-30', NULL, NULL, 0, 0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T60', '6.1',  'Plesteran & Acian',               0, '2026-11-01', '2026-11-30', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T61', '6.2',  'Pengecatan',                      0, '2026-11-15', '2026-12-05', NULL, NULL, 0, 0, 'low',    'ASAP', 'auto'),
  (v_project_id, 'T62', '6.3',  'Keramik',                         0, '2026-11-20', '2026-12-10', NULL, NULL, 0, 0, 'low',    'ASAP', 'auto'),
  (v_project_id, 'T70', '7.1',  'Pompa & Pipa',                    0, '2026-11-15', '2026-12-10', NULL, NULL, 0, 0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T71', '7.2',  'Panel Listrik',                   0, '2026-11-25', '2026-12-12', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T72', '7.3',  'Genset',                          0, '2026-12-01', '2026-12-15', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T80', '8.1',  'Rambu K3',                        0, '2026-04-15', '2026-12-15', NULL, NULL, 0, 0, 'low',    'ASAP', 'auto'),
  (v_project_id, 'T81', '8.2',  'APD Pekerja',                     0, '2026-04-15', '2026-12-15', NULL, NULL, 0, 0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T82', '8.3',  'Pos P3K',                         0, '2026-04-15', '2026-05-15', NULL, NULL, 0, 0, 'low',    'ASAP', 'auto'),

  -- ========== LEVEL 3: LEAF TASKS (dengan volume & cost) ==========
  -- Persiapan
  (v_project_id, 'T101', '1.1.1', 'Mobilisasi Alat Berat',      30, '2026-04-15', '2026-05-15', 1, 'ls',     350000000, 100, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T102', '1.1.2', 'Demobilisasi Alat Berat',    25, '2026-05-01', '2026-05-15', 1, 'ls',     250000000,   0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T111', '1.2.1', 'Papan Nama Proyek',          10, '2026-04-15', '2026-04-25', 1, 'unit',    15000000, 100, 'low',    'ASAP', 'auto'),
  (v_project_id, 'T121', '1.3.1', 'Pengukuran Topografi',       15, '2026-04-20', '2026-05-05', 5, 'ha',      25000000,  80, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T122', '1.3.2', 'Uitzet Bouwplank',           10, '2026-05-01', '2026-05-10', 1, 'ls',      40000000,  50, 'medium', 'ASAP', 'auto'),

  -- Tanah
  (v_project_id, 'T201', '2.1.1', 'Galian Tanah Biasa',         30, '2026-05-01', '2026-05-30', 15500, 'm3',     45000,  20, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T202', '2.1.2', 'Galian Tanah Keras',         30, '2026-05-15', '2026-06-15',  3200, 'm3',     85000,   0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T211', '2.2.1', 'Urugan Tanah Kembali',       20, '2026-06-01', '2026-06-20',  8500, 'm3',     55000,   0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T212', '2.2.2', 'Pemadatan Tanah',            15, '2026-06-15', '2026-06-30',  8500, 'm3',     25000,   0, 'medium', 'ASAP', 'auto'),

  -- Pondasi
  (v_project_id, 'T301', '3.1.1', 'Bore Pile D60',              40, '2026-06-01', '2026-07-10',  1200, 'm',     850000,   0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T302', '3.1.2', 'Bore Pile D80',              40, '2026-06-10', '2026-07-20',   600, 'm',    1200000,   0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T311', '3.2.1', 'Lantai Kerja',               10, '2026-07-15', '2026-07-25',   180, 'm3',    650000,   0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T312', '3.2.2', 'Pile Cap',                   20, '2026-07-20', '2026-08-10',   320, 'm3',   1350000,   0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T313', '3.2.3', 'Sloof Beton',                15, '2026-08-01', '2026-08-15',    85, 'm3',   1250000,   0, 'high',   'ASAP', 'auto'),

  -- Beton struktur
  (v_project_id, 'T401', '4.1.1', 'Kolom K1 40x40',             45, '2026-07-15', '2026-08-30',   220, 'm3',   1400000,   0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T402', '4.1.2', 'Balok B1 30x50',             30, '2026-09-01', '2026-09-30',   180, 'm3',   1350000,   0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T411', '4.2.1', 'Plat Lantai t=12cm',         30, '2026-09-15', '2026-10-15',   450, 'm2',    450000,   0, 'high',   'ASAP', 'auto'),

  -- Pintu air
  (v_project_id, 'T501', '5.1.1', 'Pintu Radial 6x4m',          45, '2026-10-01', '2026-11-15',     2, 'unit', 850000000,   0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T502', '5.1.2', 'Hoist & Mekanikal',          40, '2026-10-15', '2026-11-25',     1, 'ls',  1200000000,   0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T511', '5.2.1', 'Pintu Sorong 2x2m',          30, '2026-10-15', '2026-11-15',     3, 'unit', 180000000,   0, 'high',   'ASAP', 'auto'),

  -- Finishing
  (v_project_id, 'T601', '6.1.1', 'Plesteran',                  20, '2026-11-01', '2026-11-20',  2200, 'm2',     65000,   0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T602', '6.1.2', 'Acian',                      15, '2026-11-15', '2026-11-30',  2200, 'm2',     45000,   0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T611', '6.2.1', 'Pengecatan Interior & Eksterior', 20, '2026-11-15', '2026-12-05', 3500, 'm2',  55000,   0, 'low',    'ASAP', 'auto'),
  (v_project_id, 'T621', '6.3.1', 'Pemasangan Keramik',         15, '2026-11-20', '2026-12-10',   320, 'm2',    185000,   0, 'low',    'ASAP', 'auto'),

  -- ME
  (v_project_id, 'T701', '7.1.1', 'Pompa & Instalasi Pipa',     25, '2026-11-15', '2026-12-10',    1, 'ls',   850000000,   0, 'high',   'ASAP', 'auto'),
  (v_project_id, 'T711', '7.2.1', 'Panel Listrik & Instalasi',  15, '2026-11-25', '2026-12-12',    1, 'ls',   320000000,   0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T721', '7.3.1', 'Genset 200 kVA',             10, '2026-12-01', '2026-12-15',    1, 'unit', 480000000,   0, 'medium', 'ASAP', 'auto'),

  -- K3
  (v_project_id, 'T801', '8.1.1', 'Rambu & Signage K3',          1, '2026-04-15', '2026-12-15',    1, 'ls',    45000000,   0, 'low',    'ASAP', 'auto'),
  (v_project_id, 'T811', '8.2.1', 'APD Pekerja',                 1, '2026-04-15', '2026-12-15',    1, 'ls',   120000000,   0, 'medium', 'ASAP', 'auto'),
  (v_project_id, 'T821', '8.3.1', 'Pos P3K & Obat-obatan',       1, '2026-04-15', '2026-05-15',    1, 'ls',    25000000, 100, 'low',    'ASAP', 'auto');

  RAISE NOTICE 'Inserted tasks for project: %', v_project_id;
  RAISE NOTICE 'DONE. Refresh browser dan pilih project "Pembangunan Bendung Gerak Way Sekampung".';

END $$;

COMMIT;

-- ============================================================
-- VERIFICATION
-- ============================================================
SELECT
  'Total tasks' as metric,
  COUNT(*)::text as value
FROM public.tasks t
JOIN public.projects p ON p.id = t.project_id
WHERE p.name = 'Pembangunan Bendung Gerak Way Sekampung'
UNION ALL
SELECT
  'Summary tasks',
  COUNT(*)::text
FROM public.tasks t
JOIN public.projects p ON p.id = t.project_id
WHERE p.name = 'Pembangunan Bendung Gerak Way Sekampung' AND t.is_summary = true
UNION ALL
SELECT
  'Leaf tasks dengan volume',
  COUNT(*)::text
FROM public.tasks t
JOIN public.projects p ON p.id = t.project_id
WHERE p.name = 'Pembangunan Bendung Gerak Way Sekampung' AND t.volume > 0
UNION ALL
SELECT
  'Total nilai kontrak (Rp)',
  COALESCE(SUM(t.cost), 0)::text
FROM public.tasks t
JOIN public.projects p ON p.id = t.project_id
WHERE p.name = 'Pembangunan Bendung Gerak Way Sekampung';