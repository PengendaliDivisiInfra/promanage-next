-- ============================================================================
-- 012_master_faktor_referensi.sql
-- Fase 8.l: Master Faktor Referensi (SE DJBK No. 47/SE/Dk/2026)
-- ============================================================================

-- 1. Tabel master_faktor_referensi
CREATE TABLE IF NOT EXISTS master_faktor_referensi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  kode_tabel TEXT NOT NULL,           -- 'A.1', 'A.5', '6.A.1', dll
  nama_tabel TEXT NOT NULL,           -- 'Faktor Konversi Galian', dll
  deskripsi TEXT,                     -- Penjelasan singkat
  kategori TEXT,                      -- 'A', 'B', 'C', '6.A', 'Tabel'
  regulation_ref TEXT DEFAULT 'SE DJBK No. 47/SE/Dk/2026',
  faktor_json JSONB NOT NULL DEFAULT '{"columns": [], "rows": []}'::jsonb,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Unique constraint: kode_tabel unik per org
CREATE UNIQUE INDEX IF NOT EXISTS idx_master_faktor_org_kode
  ON master_faktor_referensi (org_id, kode_tabel);

-- 3. Index by kategori
CREATE INDEX IF NOT EXISTS idx_master_faktor_kategori
  ON master_faktor_referensi (org_id, kategori);

-- 4. RLS: semua member org bisa read; owner/admin bisa write
ALTER TABLE master_faktor_referensi ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own org faktor" ON master_faktor_referensi;
CREATE POLICY "Users view own org faktor"
  ON master_faktor_referensi FOR SELECT
  USING (org_id = public.user_org_id());

DROP POLICY IF EXISTS "Owner can insert faktor" ON master_faktor_referensi;
CREATE POLICY "Owner can insert faktor"
  ON master_faktor_referensi FOR INSERT
  WITH CHECK (
    org_id = public.user_org_id()
    AND (SELECT role FROM profiles WHERE id = auth.uid()) = 'owner'
  );

DROP POLICY IF EXISTS "Owner can update faktor" ON master_faktor_referensi;
CREATE POLICY "Owner can update faktor"
  ON master_faktor_referensi FOR UPDATE
  USING (
    org_id = public.user_org_id()
    AND (SELECT role FROM profiles WHERE id = auth.uid()) = 'owner'
  );

DROP POLICY IF EXISTS "Owner can delete faktor" ON master_faktor_referensi;
CREATE POLICY "Owner can delete faktor"
  ON master_faktor_referensi FOR DELETE
  USING (
    org_id = public.user_org_id()
    AND (SELECT role FROM profiles WHERE id = auth.uid()) = 'owner'
  );

-- 5. Trigger updated_at
DROP TRIGGER IF EXISTS set_updated_at_master_faktor ON master_faktor_referensi;
CREATE TRIGGER set_updated_at_master_faktor
  BEFORE UPDATE ON master_faktor_referensi
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 6. SEED placeholder 15 tabel faktor
-- ============================================================================
-- Gunakan subquery untuk org_id (asumsi cuma 1 org aktif)
DO $$
DECLARE
  v_org_id UUID;
BEGIN
  -- Ambil org pertama berdasarkan created_at (deterministic)
  SELECT id INTO v_org_id FROM organizations ORDER BY created_at ASC LIMIT 1;
  IF v_org_id IS NULL THEN
    RAISE NOTICE 'No organization found, skipping seed';
    RETURN;
  END IF;
  
  RAISE NOTICE 'Seeding for org_id: %', v_org_id;

  INSERT INTO master_faktor_referensi
    (org_id, kode_tabel, nama_tabel, deskripsi, kategori, display_order)
  VALUES
    (v_org_id, 'A.1',  'Faktor Konversi Galian',            'Faktor konversi volume tanah asli ke lepas', 'A', 1),
    (v_org_id, 'A.5',  'Faktor Bucket Excavator',           'Faktor pengisian bucket sesuai jenis material', 'A', 2),
    (v_org_id, 'A.6',  'Faktor Efisiensi Alat',             'Efisiensi operasional alat berat', 'A', 3),
    (v_org_id, 'A.10', 'Faktor Konversi Volume Alat',       'Konversi volume bank ke loose', 'A', 4),
    (v_org_id, 'A.11', 'Waktu Siklus Excavator',            'Waktu siklus per jenis pekerjaan', 'A', 5),
    (v_org_id, 'A.12', 'Faktor Galian',                     'Faktor kondisi galian', 'A', 6),
    (v_org_id, 'A.17', 'Faktor Konversi Beton',             'Konversi volume beton', 'A', 7),
    (v_org_id, 'A.24', 'Faktor Bahan',                      'Faktor waste material', 'A', 8),
    (v_org_id, '6.A.1', 'Faktor Overhead & Profit',         'Biaya umum + keuntungan', '6.A', 9),
    (v_org_id, '6.A.4', 'Faktor SMKK',                      'Sistem Manajemen Keselamatan Konstruksi', '6.A', 10),
    (v_org_id, 'Tabel 4',  'Faktor Efisiensi Alat (Tabel 4)',  'Efisiensi alat kondisi operasi', 'Tabel', 11),
    (v_org_id, 'Tabel 7',  'Faktor Efisiensi Dump Truck',   'Efisiensi kondisi kerja DT', 'Tabel', 12),
    (v_org_id, 'Tabel 8',  'Kecepatan Dump Truck',          'Kecepatan bermuatan & kosong', 'Tabel', 13),
    (v_org_id, 'Tabel 9',  'Faktor Bucket',                 'Faktor bucket per jenis material', 'Tabel', 14),
    (v_org_id, 'Tabel 11', 'Faktor Kedalaman Galian',       'Faktor kedalaman relatif Dm', 'Tabel', 15)
  ON CONFLICT (org_id, kode_tabel) DO NOTHING;

  RAISE NOTICE 'Seeded 15 placeholder faktor referensi';
END $$;