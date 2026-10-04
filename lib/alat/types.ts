// ============================================================================
// ALAT PRODUKTIVITAS - Type Definitions (Fase 8.i)
// Referensi: Rochmanhadi + P2HSPP Suplemen P.5 Juli 1999
// ============================================================================

export type AlatKategori =
  | 'excavator'
  | 'dump_truck'
  | 'wheel_loader'
  | 'bulldozer'
  | 'vibratory_roller'
  | 'tandem_roller'
  | 'motor_grader'
  | 'crawler_crane'
  | 'concrete_mixer'
  | 'water_pump';

export interface AlatProduktivitasRow {
  id: string;
  org_id: string;
  kategori: AlatKategori;
  nama: string;
  deskripsi: string | null;

  // Parameter produktivitas
  kapasitas_bucket: number;
  cycle_time_detik: number;
  fill_factor_default: number;
  efisiensi_default: number;
  swell_factor_default: number;

  hsd_id: string | null;
  catatan: string | null;
  is_active: boolean;
  display_order: number;

  created_at: string;
  updated_at: string;
}

export interface ProduktivitasInput {
  kategori: AlatKategori;
  kapasitas_bucket: number;
  fill_factor: number;
  cycle_time_detik: number;
  efisiensi: number;
  swell_factor: number;
  jumlah_siklus?: number; // untuk DT: n bucket
}

export interface ProduktivitasResult {
  // Intermediate
  q_per_siklus: number;        // m3 per siklus (loose)
  q_loose_per_jam: number;     // m3/jam (loose)
  q_compacted_per_jam: number; // m3/jam (compacted, setelah swell factor)

  // Final
  q_final: number;             // Nilai Q yang dipakai untuk AHSP
  satuan: 'm3/jam' | 'm2/jam' | 'ton/jam';

  // Debug
  formula_used: string;
}

// ============================================================================
// FORMULA HELPER
// ============================================================================

export const PRODUKTIVITAS_FORMULA: Record<AlatKategori, string> = {
  excavator:        'Q = (kapasitas x fill_factor x 3600 x efisiensi) / cycle_time',
  dump_truck:       'Q = (n_bucket x kapasitas x fill_factor x 3600 x efisiensi) / cycle_time x swell_factor',
  wheel_loader:     'Q = (kapasitas x fill_factor x 3600 x efisiensi) / cycle_time',
  bulldozer:        'Q = (kapasitas x fill_factor x 3600 x efisiensi) / cycle_time',
  vibratory_roller: 'Q = (lebar x kecepatan x tebal x 1000 x efisiensi) / n_pass',
  tandem_roller:    'Q = (lebar x kecepatan x tebal x 1000 x efisiensi) / n_pass',
  motor_grader:     'Q = (lebar x kecepatan x 1000 x efisiensi) / n_pass',
  crawler_crane:    'Q = (kapasitas x 3600 x efisiensi) / cycle_time',
  concrete_mixer:   'Q = (kapasitas x 3600 x efisiensi) / cycle_time',
  water_pump:       'Q = kapasitas_pompa (langsung, dari spesifikasi)',
};

// ============================================================================
// DEFAULTS & LIMITS
// ============================================================================

export const PRODUKTIVITAS_LIMITS = {
  kapasitas_bucket:    { min: 0,    max: 100 },
  fill_factor:         { min: 0.3,  max: 1.0 },
  cycle_time_detik:    { min: 1,    max: 3600 },
  efisiensi:           { min: 0.3,  max: 1.0 },
  swell_factor:        { min: 0.3,  max: 1.0 },
  jumlah_siklus:       { min: 1,    max: 50 },
} as const;

export const DEFAULT_PRODUKTIVITAS_INPUT: ProduktivitasInput = {
  kategori: 'excavator',
  kapasitas_bucket: 0.8,
  fill_factor: 0.8,
  cycle_time_detik: 25,
  efisiensi: 0.83,
  swell_factor: 0.8,
  jumlah_siklus: 5,
};