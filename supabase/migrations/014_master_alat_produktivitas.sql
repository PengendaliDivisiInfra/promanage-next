-- ============================================================
-- 014_master_alat_produktivitas.sql
-- Master produktivitas alat konstruksi (Fase 8.i)
-- Applied to production: 2026-10-05
-- ============================================================

CREATE TABLE IF NOT EXISTS public.master_alat_produktivitas (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id              UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  kategori            TEXT NOT NULL,
  nama                TEXT NOT NULL,
  deskripsi           TEXT,
  kapasitas_bucket    NUMERIC NOT NULL DEFAULT 0,
  cycle_time_detik    INTEGER NOT NULL DEFAULT 0,
  fill_factor_default NUMERIC NOT NULL DEFAULT 0.8,
  efisiensi_default   NUMERIC NOT NULL DEFAULT 0.83,
  swell_factor_default NUMERIC NOT NULL DEFAULT 0.8,
  hsd_id              UUID REFERENCES public.master_hsd(id) ON DELETE SET NULL,
  catatan             TEXT,
  is_active           BOOLEAN NOT NULL DEFAULT true,
  display_order       INTEGER DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_master_alat_org_kategori
  ON public.master_alat_produktivitas (org_id, kategori);

CREATE UNIQUE INDEX IF NOT EXISTS idx_master_alat_org_nama
  ON public.master_alat_produktivitas (org_id, nama);

ALTER TABLE public.master_alat_produktivitas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "member view own org alat" ON public.master_alat_produktivitas;
CREATE POLICY "member view own org alat" ON public.master_alat_produktivitas
  FOR SELECT USING (org_id = public.user_org_id());

DROP POLICY IF EXISTS "owner admin write alat" ON public.master_alat_produktivitas;
CREATE POLICY "owner admin write alat" ON public.master_alat_produktivitas
  FOR ALL USING (
    org_id = public.user_org_id()
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('owner', 'admin')
  );

DROP TRIGGER IF EXISTS trg_master_alat_updated ON public.master_alat_produktivitas;
CREATE TRIGGER trg_master_alat_updated
  BEFORE UPDATE ON public.master_alat_produktivitas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- SEED 15 alat konstruksi umum (PUPR)
-- ============================================================
INSERT INTO public.master_alat_produktivitas
  (org_id, kategori, nama, deskripsi, kapasitas_bucket, cycle_time_detik,
   fill_factor_default, efisiensi_default, swell_factor_default, display_order)
SELECT o.id,
       v.kategori, v.nama, v.deskripsi, v.kapasitas_bucket, v.cycle_time_detik,
       v.fill_factor_default, v.efisiensi_default, v.swell_factor_default, v.display_order
FROM (SELECT id FROM public.organizations ORDER BY created_at ASC LIMIT 1) o,
(VALUES
  ('excavator',       'Excavator PC-100 (0.4 m3)', 'Excavator kecil untuk galian',       0.4000, 20,  0.8000, 0.8300, 0.8000, 1),
  ('excavator',       'Excavator PC-200 (0.8 m3)', 'Excavator sedang, umum dipakai',     0.8000, 25,  0.8000, 0.8300, 0.8000, 2),
  ('excavator',       'Excavator PC-300 (1.2 m3)', 'Excavator besar, galian volume besar', 1.2000, 30, 0.7500, 0.8300, 0.8000, 3),
  ('dump_truck',      'Dump Truck 6 Ton',          'DT kecil, jarak dekat',             3.5000, 720, 0.9000, 0.8300, 0.8000, 4),
  ('dump_truck',      'Dump Truck 8 Ton',          'DT sedang, umum dipakai',           5.0000, 780, 0.9000, 0.8300, 0.8000, 5),
  ('dump_truck',      'Dump Truck 10 Ton',         'DT besar, jarak jauh',              6.5000, 840, 0.9000, 0.8300, 0.8000, 6),
  ('wheel_loader',    'Wheel Loader 1.0 m3',       'WL kecil untuk loading',            1.0000, 15,  0.8000, 0.8300, 0.8000, 7),
  ('wheel_loader',    'Wheel Loader 1.5 m3',       'WL sedang, umum dipakai',           1.5000, 18,  0.8000, 0.8300, 0.8000, 8),
  ('bulldozer',       'Bulldozer D6 (110 HP)',     'Bulldozer untuk spreading',         2.5000, 30,  0.7500, 0.8300, 0.8000, 9),
  ('vibratory_roller','Vibratory Roller 8 Ton',    'Compactor getar',                   0.0000, 0,   0.0000, 0.8300, 0.0000, 10),
  ('tandem_roller',   'Tandem Roller 6-8 Ton',     'Compactor aspal',                   0.0000, 0,   0.0000, 0.8300, 0.0000, 11),
  ('motor_grader',    'Motor Grader 120 HP',       'Peralatan dan grading',             0.0000, 0,   0.0000, 0.8300, 0.0000, 12),
  ('crawler_crane',   'Crawler Crane 25 Ton',      'Angkat material berat',             0.0000, 0,   0.0000, 0.8300, 0.0000, 13),
  ('concrete_mixer',  'Concrete Mixer 0.5 m3',     'Molen beton kecil',                 0.5000, 90,  0.8000, 0.8300, 0.0000, 14),
  ('water_pump',      'Water Pump 4 inch',         'Pompa air untuk dewatering',        0.0000, 0,   0.0000, 0.8300, 0.0000, 15)
) AS v(kategori, nama, deskripsi, kapasitas_bucket, cycle_time_detik,
       fill_factor_default, efisiensi_default, swell_factor_default, display_order)
ON CONFLICT (org_id, nama) DO NOTHING;