import { describe, it, expect } from 'vitest';
import {
  calculateProduktivitas,
  validateProduktivitasInput,
} from '@/lib/alat/produktivitas';

describe('calculateProduktivitas', () => {
  // Test 1: Excavator basic
  it('test 1: excavator basic - Q = (q x Fb x 3600 x E) / Cm', () => {
    const result = calculateProduktivitas({
      kategori: 'excavator',
      kapasitas_bucket: 0.8,
      fill_factor: 0.8,
      cycle_time_detik: 25,
      efisiensi: 0.83,
      swell_factor: 0.8,
    });

    // q_per_siklus = 0.8 x 0.8 = 0.64
    // q_loose_per_jam = (0.64 x 3600 x 0.83) / 25 = 1912.32 / 25 = 76.4928
    // q_compacted = 76.4928 x 0.8 = 61.19424
    expect(result.q_per_siklus).toBe(0.64);
    expect(result.q_loose_per_jam).toBeCloseTo(76.49, 1);
    expect(result.q_compacted_per_jam).toBeCloseTo(61.19, 1);
    expect(result.q_final).toBeCloseTo(61.19, 1);
    expect(result.satuan).toBe('m3/jam');
  });

  // Test 2: Dump Truck dengan swell factor
  it('test 2: dump truck - dengan jumlah siklus', () => {
    const result = calculateProduktivitas({
      kategori: 'dump_truck',
      kapasitas_bucket: 5.0,
      fill_factor: 0.9,
      cycle_time_detik: 780,
      efisiensi: 0.83,
      swell_factor: 0.8,
      jumlah_siklus: 5,
    });

    // q_per_siklus = 5 x 5.0 x 0.9 = 22.5
    // q_loose = (22.5 x 3600 x 0.83) / 780 = 67230 / 780 = 86.192...
    // q_compacted = 86.192 x 0.8 = 68.95...
    expect(result.q_per_siklus).toBe(22.5);
    expect(result.q_loose_per_jam).toBeCloseTo(86.19, 1);
    expect(result.q_compacted_per_jam).toBeCloseTo(68.95, 1);
  });

  // Test 3: Concrete Mixer
  it('test 3: concrete mixer - Q tanpa swell factor', () => {
    const result = calculateProduktivitas({
      kategori: 'concrete_mixer',
      kapasitas_bucket: 0.5,
      fill_factor: 0.8,
      cycle_time_detik: 90,
      efisiensi: 0.83,
      swell_factor: 0.0,
    });

    // q_per_siklus = 0.5
    // q = (0.5 x 3600 x 0.83) / 90 = 1494 / 90 = 16.6
    expect(result.q_per_siklus).toBe(0.5);
    expect(result.q_loose_per_jam).toBeCloseTo(16.6, 1);
    expect(result.q_compacted_per_jam).toBeCloseTo(16.6, 1);
  });

  // Test 4: Edge case - cycle_time = 0
  it('test 4: edge case - cycle_time = 0 tidak crash', () => {
    const result = calculateProduktivitas({
      kategori: 'excavator',
      kapasitas_bucket: 0.8,
      fill_factor: 0.8,
      cycle_time_detik: 0,
      efisiensi: 0.83,
      swell_factor: 0.8,
    });

    // Guard: cycle_time fallback ke 1, jadi tidak Infinity/NaN
    expect(isFinite(result.q_final)).toBe(true);
    expect(result.q_final).toBeGreaterThan(0);
  });

  // Test 5: Edge case - efisiensi = 0
  it('test 5: edge case - efisiensi = 0 fallback ke 1', () => {
    const result = calculateProduktivitas({
      kategori: 'excavator',
      kapasitas_bucket: 0.8,
      fill_factor: 0.8,
      cycle_time_detik: 25,
      efisiensi: 0,
      swell_factor: 0.8,
    });

    // Guard: efisiensi fallback ke 1
    // q_loose = (0.64 x 3600 x 1) / 25 = 2304 / 25 = 92.16
    expect(result.q_loose_per_jam).toBeCloseTo(92.16, 1);
    expect(isFinite(result.q_final)).toBe(true);
  });

  // Test 6: Wheel Loader (sama rumus dengan excavator)
  it('test 6: wheel loader - sama rumus dengan excavator', () => {
    const result = calculateProduktivitas({
      kategori: 'wheel_loader',
      kapasitas_bucket: 1.5,
      fill_factor: 0.8,
      cycle_time_detik: 18,
      efisiensi: 0.83,
      swell_factor: 0.8,
    });

    // q_per_siklus = 1.5 x 0.8 = 1.2
    // q_loose = (1.2 x 3600 x 0.83) / 18 = 3585.6 / 18 = 199.2
    // q_compacted = 199.2 x 0.8 = 159.36
    expect(result.q_per_siklus).toBe(1.2);
    expect(result.q_loose_per_jam).toBeCloseTo(199.2, 1);
    expect(result.q_compacted_per_jam).toBeCloseTo(159.36, 1);
  });
});

describe('validateProduktivitasInput', () => {
  it('test 7: menolak nilai di luar batas', () => {
    const errors = validateProduktivitasInput({
      kapasitas_bucket: 200,
      fill_factor: 1.5,
      cycle_time_detik: 0,
      efisiensi: 0.1,
    });
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some(e => e.includes('Kapasitas'))).toBe(true);
    expect(errors.some(e => e.includes('Fill factor'))).toBe(true);
    expect(errors.some(e => e.includes('Efisiensi'))).toBe(true);
  });

  it('test 8: menerima nilai valid', () => {
    const errors = validateProduktivitasInput({
      kapasitas_bucket: 0.8,
      fill_factor: 0.8,
      cycle_time_detik: 25,
      efisiensi: 0.83,
      swell_factor: 0.8,
    });
    expect(errors).toEqual([]);
  });
});