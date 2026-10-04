-- ============================================================
-- 015_master_faktor_alat.sql
-- Master faktor alat (Fa, Fb, Fd, D) -- Fase 8.i
-- Applied to production: 2026-10-05
-- ============================================================

CREATE TABLE IF NOT EXISTS public.master_faktor_alat (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  kategori      TEXT NOT NULL,
  nama_preset   TEXT NOT NULL,
  deskripsi     TEXT,
  nilai_min     NUMERIC,
  nilai_max     NUMERIC,
  nilai_default NUMERIC NOT NULL,
  satuan        TEXT,
  for_kategori  TEXT,
  display_order INTEGER DEFAULT 100,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_faktor_alat_org_kategori
  ON public.master_faktor_alat (org_id, kategori);

ALTER TABLE public.master_faktor_alat ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "member view faktor alat" ON public.master_faktor_alat;
CREATE POLICY "member view faktor alat" ON public.master_faktor_alat
  FOR SELECT USING (org_id = public.user_org_id());

DROP POLICY IF EXISTS "owner admin write faktor alat" ON public.master_faktor_alat;
CREATE POLICY "owner admin write faktor alat" ON public.master_faktor_alat
  FOR ALL USING (
    org_id = public.user_org_id()
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('owner', 'admin')
  );

DROP TRIGGER IF EXISTS trg_master_faktor_alat_updated ON public.master_faktor_alat;
CREATE TRIGGER trg_master_faktor_alat_updated
  BEFORE UPDATE ON public.master_faktor_alat
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- SEED 24 faktor alat (Fa, Fb, Fd, D)
-- ============================================================
INSERT INTO public.master_faktor_alat
  (org_id, kategori, nama_preset, deskripsi, nilai_min, nilai_max,
   nilai_default, satuan, for_kategori, display_order)
SELECT o.id,
       v.kategori, v.nama_preset, v.deskripsi, v.nilai_min, v.nilai_max,
       v.nilai_default, v.satuan, v.for_kategori, v.display_order
FROM (SELECT id FROM public.organizations ORDER BY created_at ASC LIMIT 1) o,
(VALUES
  ('Fa', 'Baik Sekali (0.83 - 0.92)',  '55 menit/jam efisien',             0.83, 0.92, 0.83, NULL,     NULL,           1),
  ('Fa', 'Baik (0.75 - 0.83)',         '50 menit/jam efisien',             0.75, 0.83, 0.83, NULL,     NULL,           2),
  ('Fa', 'Sedang (0.67 - 0.75)',       '45 menit/jam efisien',             0.67, 0.75, 0.75, NULL,     NULL,           3),
  ('Fa', 'Buruk (0.58 - 0.67)',        '40 menit/jam efisien',             0.58, 0.67, 0.67, NULL,     NULL,           4),
  ('Fa', 'Buruk Sekali (0.42 - 0.50)', '30 menit/jam efisien',             0.42, 0.50, 0.50, NULL,     NULL,           5),
  ('Fb', 'DT - Normal',                'Dump Truck kondisi jalan normal',  0.70, 0.80, 0.70, NULL,     'dump_truck',  10),
  ('Fb', 'DT - Jalan Rusak',           'Dump Truck jalan rusak',           0.70, 0.75, 0.75, NULL,     'dump_truck',  11),
  ('Fb', 'Pompa - Standar',            'Pompa air head loss normal',       0.60, 0.75, 0.65, NULL,     'water_pump',  12),
  ('Fb', 'Excavator - Mudah',          'Tanah liat lunak, pasir, gembur',  0.90, 1.00, 0.90, NULL,     'excavator',   20),
  ('Fb', 'Excavator - Sedang',         'Tanah liat agak keras',            0.80, 0.90, 0.85, NULL,     'excavator',   21),
  ('Fb', 'Excavator - Agak Sulit',     'Tanah keras, batuan kecil',        0.70, 0.80, 0.75, NULL,     'excavator',   22),
  ('Fb', 'Excavator - Sulit',          'Batuan keras, batu cadas',         0.50, 0.70, 0.60, NULL,     'excavator',   23),
  ('Fb', 'WL - Mudah',                 'Agregat halus, pasir',             0.95, 1.00, 0.97, NULL,     'wheel_loader',25),
  ('Fb', 'WL - Sedang',                'Agregat kasar campur',             0.85, 0.90, 0.87, NULL,     'wheel_loader',26),
  ('Fb', 'WL - Agak Sulit',            'Batu pecah hasil crusher',         0.80, 0.85, 0.82, NULL,     'wheel_loader',27),
  ('Fb', 'WL - Sulit',                 'Bola peledakan besar',             0.65, 0.75, 0.70, NULL,     'wheel_loader',28),
  ('Fd', 'Bulldozer - Mudah',          'Tanah gembur, jarak dorong dekat', 0.90, 1.00, 0.90, NULL,     'bulldozer',   30),
  ('Fd', 'Bulldozer - Sedang',         'Tanah campur kerikil',             0.70, 0.80, 0.80, NULL,     'bulldozer',   31),
  ('Fd', 'Bulldozer - Agak Sulit',     'Tanah liat tinggi, kerikil',       0.60, 0.70, 0.65, NULL,     'bulldozer',   32),
  ('Fd', 'Bulldozer - Sulit',          'Batuan peledakan keras',           0.40, 0.60, 0.50, NULL,     'bulldozer',   33),
  ('D',  'Tanah Biasa/Lempung',        'Loose density tanah',              1.40, 1.60, 1.50, 'ton/m3', 'dump_truck',  40),
  ('D',  'Pasir/Kerikil',              'Loose density pasir',              1.60, 1.80, 1.70, 'ton/m3', 'dump_truck',  41),
  ('D',  'Batu Cadas/Keras',           'Loose density batuan',             1.80, 2.20, 2.00, 'ton/m3', 'dump_truck',  42),
  ('D',  'Batubara',                   'Loose density batubara',           0.80, 1.00, 0.90, 'ton/m3', 'dump_truck',  43)
) AS v(kategori, nama_preset, deskripsi, nilai_min, nilai_max,
       nilai_default, satuan, for_kategori, display_order)
ON CONFLICT DO NOTHING;