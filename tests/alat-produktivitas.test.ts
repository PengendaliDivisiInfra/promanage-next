import { describe, it, expect } from 'vitest';
import {
  calculateProduktivitas,
  validateProduktivitasInput,
} from '@/lib/alat/produktivitas';

describe('calculateProduktivitas - 9 formula PUPR', () => {
  // ============================================================
  // 1. EXCAVATOR
  // Q = (q x 60 x Fb x Fa) / Ts
  // ============================================================
  it('test 1: excavator - Q = (q x 60 x Fb x Fa) / Ts', () => {
    const result = calculateProduktivitas({
      kategori: 'excavator',
      kapasitas_bucket: 0.8,
      fill_factor: 0.8,
      cycle_time_menit: 0.42,   // ~25 detik
      efisiensi: 0.83,
    });

    // Q = (0.8 x 60 x 0.8 x 0.83) / 0.42 = 31.872 / 0.42 = 75.89
    expect(result.q_final).toBeCloseTo(75.89, 1);
    expect(result.satuan).toBe('m3/jam');
    expect(result.formula_used).toContain('Fb');
  });

  // ============================================================
  // 2. DUMP TRUCK
  // Q = (V x 60 x Fa) / (Ts x D)
  // ============================================================
  it('test 2: dump truck - Q = (V x 60 x Fa) / (Ts x D)', () => {
    const result = calculateProduktivitas({
      kategori: 'dump_truck',
      dump_volume: 5,
      density: 1.5,
      cycle_time_menit: 13,     // 780 detik
      efisiensi: 0.83,
    });

    // Q = (5 x 60 x 0.83) / (13 x 1.5) = 249 / 19.5 = 12.77
    expect(result.q_final).toBeCloseTo(12.77, 1);
    expect(result.satuan).toBe('m3/jam');
  });

  // ============================================================
  // 3. WHEEL LOADER
  // Q = (q x 60 x Fb x Fa) / Ts
  // ============================================================
  it('test 3: wheel loader - Q = (q x 60 x Fb x Fa) / Ts', () => {
    const result = calculateProduktivitas({
      kategori: 'wheel_loader',
      kapasitas_bucket: 1.5,
      fill_factor: 0.87,
      cycle_time_menit: 0.3,
      efisiensi: 0.83,
    });

    // Q = (1.5 x 60 x 0.87 x 0.83) / 0.3 = 64.99 / 0.3 = 216.62
    expect(result.q_final).toBeCloseTo(216.62, 1);
    expect(result.satuan).toBe('m3/jam');
  });

  // ============================================================
  // 4. BULLDOZER
  // q = H^2 x L x Fd ; Q = (q x 60 x Fa) / Ts
  // ============================================================
  it('test 4: bulldozer - q = H^2 x L x Fd', () => {
    const result = calculateProduktivitas({
      kategori: 'bulldozer',
      blade_height: 1.1,
      blade_length: 3.5,
      blade_factor: 0.8,
      cycle_time_menit: 0.5,
      efisiensi: 0.83,
    });

    // q = 1.1^2 x 3.5 x 0.8 = 1.21 x 3.5 x 0.8 = 3.388
    // Q = (3.388 x 60 x 0.83) / 0.5 = 168.72 / 0.5 = 337.44
    expect(result.q_final).toBeCloseTo(337.44, 1);
    expect(result.satuan).toBe('m3/jam');
  });

  // ============================================================
  // 5. VIBRATORY ROLLER
  // Q = (W x V x H x 1000 x Fa) / N
  // ============================================================
  it('test 5: vibratory roller - Q = (W x V x H x 1000 x Fa) / N', () => {
    const result = calculateProduktivitas({
      kategori: 'vibratory_roller',
      roller_width: 2.1,
      roller_speed: 4.0,
      layer_thickness: 0.2,
      n_passes: 6,
      efisiensi: 0.83,
    });

    // Q = (2.1 x 4 x 0.2 x 1000 x 0.83) / 6 = 1394.4 / 6 = 232.4
    expect(result.q_final).toBeCloseTo(232.4, 1);
    expect(result.satuan).toBe('m3/jam');
  });

  // ============================================================
  // 6. TANDEM ROLLER
  // ============================================================
  it('test 6: tandem roller - sama rumus dengan vibratory', () => {
    const result = calculateProduktivitas({
      kategori: 'tandem_roller',
      roller_width: 1.8,
      roller_speed: 5.0,
      layer_thickness: 0.15,
      n_passes: 4,
      efisiensi: 0.83,
    });

    // Q = (1.8 x 5 x 0.15 x 1000 x 0.83) / 4 = 1120.5 / 4 = 280.125
    expect(result.q_final).toBeCloseTo(280.13, 1);
    expect(result.satuan).toBe('m3/jam');
  });

  // ============================================================
  // 7. MOTOR GRADER
  // Q = V x (Le - Lo) x 1000 x Fa
  // ============================================================
  it('test 7: motor grader - Q = V x (Le - Lo) x 1000 x Fa', () => {
    const result = calculateProduktivitas({
      kategori: 'motor_grader',
      grader_speed: 4.0,
      effective_width: 3.1,
      overlap_width: 0.3,
      efisiensi: 0.83,
    });

    // Q = 4 x (3.1 - 0.3) x 1000 x 0.83 = 4 x 2.8 x 830 = 9296
    expect(result.q_final).toBeCloseTo(9296, 0);
    expect(result.satuan).toBe('m2/jam');
  });

  // ============================================================
  // 8. CRAWLER CRANE
  // Q = (q x 60 x Fa) / Ts
  // ============================================================
  it('test 8: crawler crane - Q = (q x 60 x Fa) / Ts', () => {
    const result = calculateProduktivitas({
      kategori: 'crawler_crane',
      kapasitas_bucket: 25,
      cycle_time_menit: 5,
      efisiensi: 0.83,
    });

    // Q = (25 x 60 x 0.83) / 5 = 1245 / 5 = 249
    expect(result.q_final).toBeCloseTo(249, 1);
    expect(result.satuan).toBe('ton/jam');
  });

  // ============================================================
  // 9. CONCRETE MIXER
  // Q = (V x 60 x Fa) / Ts
  // ============================================================
  it('test 9: concrete mixer - Q = (V x 60 x Fa) / Ts', () => {
    const result = calculateProduktivitas({
      kategori: 'concrete_mixer',
      kapasitas_bucket: 0.5,
      cycle_time_menit: 1.5,
      efisiensi: 0.83,
    });

    // Q = (0.5 x 60 x 0.83) / 1.5 = 24.9 / 1.5 = 16.6
    expect(result.q_final).toBeCloseTo(16.6, 1);
    expect(result.satuan).toBe('m3/jam');
  });

  // ============================================================
  // 10. WATER PUMP
  // Q = q x 60 x Fa
  // ============================================================
  it('test 10: water pump - Q = q x 60 x Fa', () => {
    const result = calculateProduktivitas({
      kategori: 'water_pump',
      pump_debit: 0.5,
      efisiensi: 0.65,
    });

    // Q = 0.5 x 60 x 0.65 = 19.5
    expect(result.q_final).toBeCloseTo(19.5, 1);
    expect(result.satuan).toBe('m3/jam');
  });

  // ============================================================
  // 11. Edge case: divide-by-zero guard
  // ============================================================
  it('test 11: edge case - Ts = 0 tidak crash', () => {
    const result = calculateProduktivitas({
      kategori: 'excavator',
      kapasitas_bucket: 0.8,
      fill_factor: 0.8,
      cycle_time_menit: 0,
      efisiensi: 0.83,
    });

    expect(isFinite(result.q_final)).toBe(true);
    expect(result.q_final).toBeGreaterThan(0);
  });

  // ============================================================
  // 12. Edge case: efisiensi = 0 fallback ke 1
  // ============================================================
  it('test 12: edge case - Fa = 0 fallback ke 1', () => {
    const result = calculateProduktivitas({
      kategori: 'excavator',
      kapasitas_bucket: 0.8,
      fill_factor: 0.8,
      cycle_time_menit: 0.42,
      efisiensi: 0,
    });

    // Q = (0.8 x 60 x 0.8 x 1) / 0.42 = 38.4 / 0.42 = 91.43
    expect(result.q_final).toBeCloseTo(91.43, 1);
    expect(isFinite(result.q_final)).toBe(true);
  });
});

describe('validateProduktivitasInput', () => {
  it('test 13: menolak efisiensi di luar batas', () => {
    const errors = validateProduktivitasInput({
      kategori: 'excavator',
      efisiensi: 1.5,
    });
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some(e => e.includes('Fa'))).toBe(true);
  });

  it('test 14: menolak Ts = 0 (di bawah min 0.10)', () => {
    const errors = validateProduktivitasInput({
      kategori: 'excavator',
      cycle_time_menit: 0,
    });
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some(e => e.includes('Ts'))).toBe(true);
  });

  it('test 15: menerima input excavator valid', () => {
    const errors = validateProduktivitasInput({
      kategori: 'excavator',
      kapasitas_bucket: 0.8,
      fill_factor: 0.8,
      cycle_time_menit: 0.42,
      efisiensi: 0.83,
    });
    expect(errors).toEqual([]);
  });
});