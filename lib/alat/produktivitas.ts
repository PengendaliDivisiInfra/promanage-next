// ============================================================================
// ALAT PRODUKTIVITAS - Formula & Calculator (Fase 8.i)
// Referensi: Rochmanhadi + P2HSPP Suplemen P.5 Juli 1999
// ============================================================================

import { createAdminClient } from '@/lib/supabase/admin';
import {
  type AlatKategori,
  type AlatProduktivitasRow,
  type ProduktivitasInput,
  type ProduktivitasResult,
  DEFAULT_PRODUKTIVITAS_INPUT,
  PRODUKTIVITAS_FORMULA,
  PRODUKTIVITAS_LIMITS,
} from './types';

// ============================================================================
// CORE FORMULA - Pure function (bisa di-unit-test tanpa DB)
// ============================================================================
export function calculateProduktivitas(
  input: Partial<ProduktivitasInput>
): ProduktivitasResult {
  const p: ProduktivitasInput = { ...DEFAULT_PRODUKTIVITAS_INPUT, ...input };
  const kategori = p.kategori;

  // Safety guard: divide-by-zero
  const cycleTime = p.cycle_time_detik > 0 ? p.cycle_time_detik : 1;
  const efisiensi = p.efisiensi > 0 ? p.efisiensi : 1;
  const fillFactor = p.fill_factor > 0 ? p.fill_factor : 1;
  const swellFactor = p.swell_factor > 0 ? p.swell_factor : 1;
  const nSiklus = (p.jumlah_siklus ?? 1) > 0 ? (p.jumlah_siklus ?? 1) : 1;

  let q_per_siklus = 0;
  let q_loose_per_jam = 0;
  let q_compacted_per_jam = 0;
  let satuan: 'm3/jam' | 'm2/jam' | 'ton/jam' = 'm3/jam';

  // ============================================================
  // Switch per kategori
  // ============================================================
  if (kategori === 'excavator' || kategori === 'wheel_loader' || kategori === 'bulldozer') {
    // Q = (kapasitas x fill_factor x 3600 x efisiensi) / cycle_time
    q_per_siklus = p.kapasitas_bucket * fillFactor;
    q_loose_per_jam = (q_per_siklus * 3600 * efisiensi) / cycleTime;
    q_compacted_per_jam = q_loose_per_jam * swellFactor;
    satuan = 'm3/jam';

  } else if (kategori === 'dump_truck') {
    // Q = (n_bucket x kapasitas x fill_factor x 3600 x efisiensi) / cycle_time x swell_factor
    q_per_siklus = nSiklus * p.kapasitas_bucket * fillFactor;
    q_loose_per_jam = (q_per_siklus * 3600 * efisiensi) / cycleTime;
    q_compacted_per_jam = q_loose_per_jam * swellFactor;
    satuan = 'm3/jam';

  } else if (kategori === 'concrete_mixer') {
    // Q = (kapasitas x 3600 x efisiensi) / cycle_time
    q_per_siklus = p.kapasitas_bucket;
    q_loose_per_jam = (q_per_siklus * 3600 * efisiensi) / cycleTime;
    q_compacted_per_jam = q_loose_per_jam;
    satuan = 'm3/jam';

  } else if (kategori === 'crawler_crane') {
    // Q = (kapasitas x 3600 x efisiensi) / cycle_time
    q_per_siklus = p.kapasitas_bucket;
    q_loose_per_jam = (q_per_siklus * 3600 * efisiensi) / cycleTime;
    q_compacted_per_jam = q_loose_per_jam;
    satuan = 'ton/jam';

  } else if (kategori === 'water_pump') {
    // Q = kapasitas_pompa langsung (dari spesifikasi)
    q_per_siklus = p.kapasitas_bucket;
    q_loose_per_jam = p.kapasitas_bucket * efisiensi;
    q_compacted_per_jam = q_loose_per_jam;
    satuan = 'm3/jam';

  } else {
    // Fallback (roller, grader - belum implement, return 0)
    q_per_siklus = 0;
    q_loose_per_jam = 0;
    q_compacted_per_jam = 0;
    satuan = 'm2/jam';
  }

  // Q final = pakai compacted (kecuali DT yang memang loose->compacted)
  const q_final = q_compacted_per_jam;

  return {
    q_per_siklus: round2(q_per_siklus),
    q_loose_per_jam: round2(q_loose_per_jam),
    q_compacted_per_jam: round2(q_compacted_per_jam),
    q_final: round2(q_final),
    satuan,
    formula_used: PRODUKTIVITAS_FORMULA[kategori],
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// ============================================================================
// VALIDATOR
// ============================================================================
export function validateProduktivitasInput(input: Partial<ProduktivitasInput>): string[] {
  const errors: string[] = [];

  const check = (key: keyof typeof PRODUKTIVITAS_LIMITS, label: string) => {
    const value = input[key as keyof ProduktivitasInput];
    if (value === undefined || value === null) return;
    const num = Number(value);
    if (!isFinite(num)) {
      errors.push(label + ' tidak valid');
      return;
    }
    const limits = PRODUKTIVITAS_LIMITS[key];
    if (num < limits.min || num > limits.max) {
      errors.push(label + ' harus antara ' + limits.min + ' - ' + limits.max);
    }
  };

  check('kapasitas_bucket', 'Kapasitas bucket');
  check('fill_factor', 'Fill factor');
  check('cycle_time_detik', 'Cycle time');
  check('efisiensi', 'Efisiensi');
  check('swell_factor', 'Swell factor');
  if (input.jumlah_siklus !== undefined) {
    check('jumlah_siklus', 'Jumlah siklus');
  }

  return errors;
}

// ============================================================================
// DB HELPERS
// ============================================================================
export async function listAlatProduktivitas(orgId: string): Promise<AlatProduktivitasRow[]> {
  const admin = createAdminClient();
  const { data } = await (admin.from('master_alat_produktivitas') as any)
    .select('*')
    .eq('org_id', orgId)
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  return data || [];
}

export async function getAlatProduktivitas(alatId: string): Promise<AlatProduktivitasRow | null> {
  const admin = createAdminClient();
  const { data } = await (admin.from('master_alat_produktivitas') as any)
    .select('*')
    .eq('id', alatId)
    .maybeSingle();
  return data || null;
}

// ============================================================================
// GENERATE AHSP A.3 - dari hasil produktivitas
// ============================================================================
export interface GenerateAHSPInput {
  alat: AlatProduktivitasRow;
  produktivitas: ProduktivitasResult;
  hsd_upah_operator_id?: string;
  hsd_bahan_bakar_id?: string;
  hsd_pelumas_id?: string;
  overhead_pct?: number;
  project_id?: string;
}

export interface GenerateAHSPComponent {
  hsd_id: string;
  component_type: 'Upah' | 'Bahan' | 'Alat';
  coefficient: number;
  notes: string;
}

export interface GenerateAHSPPreview {
  ahsp_code: string;
  description: string;
  unit: string;
  components: GenerateAHSPComponent[];
  notes: string;
}

export function buildAHSPFromProduktivitas(
  input: GenerateAHSPInput
): GenerateAHSPPreview {
  const { alat, produktivitas, hsd_upah_operator_id, hsd_bahan_bakar_id, hsd_pelumas_id } = input;

  // Q = m3/jam → 1 m3 butuh 1/Q jam
  const Q = produktivitas.q_final > 0 ? produktivitas.q_final : 1;
  const jam_per_m3 = 1 / Q;

  const components: GenerateAHSPComponent[] = [];

  // 1. Alat: pakai HSD alat (1 jam × jam_per_m3 = jam_per_m3 jam)
  if (alat.hsd_id) {
    components.push({
      hsd_id: alat.hsd_id,
      component_type: 'Alat',
      coefficient: round4(jam_per_m3),
      notes: 'Alat: ' + alat.nama + ' (' + round2(Q) + ' m3/jam)',
    });
  }

  // 2. Upah operator: rasio jam_per_m3 × 1 operator
  if (hsd_upah_operator_id) {
    components.push({
      hsd_id: hsd_upah_operator_id,
      component_type: 'Upah',
      coefficient: round4(jam_per_m3),
      notes: 'Operator per m3 (1 jam / ' + round2(Q) + ' m3)',
    });
  }

  // 3. Bahan bakar + pelumas (opsional, kalau HSD tersedia)
  if (hsd_bahan_bakar_id) {
    components.push({
      hsd_id: hsd_bahan_bakar_id,
      component_type: 'Bahan',
      coefficient: round4(jam_per_m3 * 1), // asumsi 1 L/jam, akan di-fine-tune user
      notes: 'BBM per m3',
    });
  }
  if (hsd_pelumas_id) {
    components.push({
      hsd_id: hsd_pelumas_id,
      component_type: 'Bahan',
      coefficient: round4(jam_per_m3 * 0.1), // asumsi 0.1 L/jam
      notes: 'Pelumas per m3',
    });
  }

  // Generate AHSP code sementara
  const prefix = 'A.3.' + alat.kategori.toUpperCase().substring(0, 4) + '.';
  const suffix = Math.floor(Date.now() / 1000) % 10000;
  const ahsp_code = prefix + suffix;

  return {
    ahsp_code,
    description: 'Pekerjaan ' + alat.nama + ' - produktivitas ' + round2(Q) + ' m3/jam',
    unit: 'm3',
    components,
    notes: 'Auto-generate dari kalkulator produktivitas. Coefficients dapat di-tune manual.',
  };
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}