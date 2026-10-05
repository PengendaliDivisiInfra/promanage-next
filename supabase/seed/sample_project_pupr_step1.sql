-- ============================================================
-- Sample project PUPR - SPLIT version (run step-by-step)
-- IDs hardcoded dari HANDOFF (hindari auth.uid() NULL di SQL Editor)
-- ============================================================

-- STEP 1: Bersihkan existing (opsional, jalankan kalau perlu reset)
DELETE FROM daily_targets WHERE project_id IN (SELECT id FROM projects WHERE name = 'Pembangunan Bendung Gerak Way Sekampung');
DELETE FROM progress_history WHERE project_id IN (SELECT id FROM projects WHERE name = 'Pembangunan Bendung Gerak Way Sekampung');
DELETE FROM tasks WHERE project_id IN (SELECT id FROM projects WHERE name = 'Pembangunan Bendung Gerak Way Sekampung');
DELETE FROM project_calendar WHERE project_id IN (SELECT id FROM projects WHERE name = 'Pembangunan Bendung Gerak Way Sekampung');
DELETE FROM project_members WHERE project_id IN (SELECT id FROM projects WHERE name = 'Pembangunan Bendung Gerak Way Sekampung');
DELETE FROM projects WHERE name = 'Pembangunan Bendung Gerak Way Sekampung';

-- STEP 2: Insert project (pakai org_id + user_id hardcoded dari HANDOFF)
-- Ambil org_id dari profil untuk safety:
INSERT INTO projects (
  org_id, name, location, contract_number, contract_date, sppmk_date,
  contract_value, owner_name, owner_address, owner_contact,
  company_name, company_address, company_phone, company_email,
  notes, created_by, work_hours_per_day, efficiency_factor, work_days_pattern
)
SELECT
  p.org_id,
  'Pembangunan Bendung Gerak Way Sekampung',
  'Kabupaten Pringsewu, Lampung',
  'HK.02.03/PJPA/LAMPUNG/2026-045',
  '2026-04-01'::date,
  '2026-04-15'::date,
  15800000000,
  'Balai Besar Wilayah Sungai Mesuji Sekampung',
  'Jl. Wolter Monginsidi No. 71, Bandar Lampung',
  '+62 721 1234567',
  'PT Karya Sumber Daya Nusantara',
  'Jl. Gatot Subroto No. 88, Jakarta Selatan',
  '+62 21 5566778',
  'admin@ksdn.co.id',
  'Sample project untuk test fitur ProManage',
  p.id,
  8.0, 0.85, 'mon-sat'
FROM profiles p
WHERE p.email = 'engineeringf@gmail.com'
  AND p.org_id IS NOT NULL
LIMIT 1;

-- STEP 3: Cek project ter-insert + ambil UUID-nya
SELECT id, name, org_id, created_by, created_at
FROM projects
WHERE name = 'Pembangunan Bendung Gerak Way Sekampung';