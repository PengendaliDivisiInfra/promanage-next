import { describe, it, expect } from 'vitest';
import { calculateHsdAlat, validateHsdAlatParams } from '@/lib/ahsp/hsd-alat';

describe('calculateHsdAlat', () => {
  // ============================================================
  // Test 1: Fixed cost - depresiasi
  // ============================================================
  it('test 1: menghitung depresiasi dengan benar', () => {
    const result = calculateHsdAlat({
      harga_pokok: 1_000_000_000,
      nilai_sisa_pct: 10,
      umur_ekonomis_tahun: 5,
      jam_operasi_per_tahun: 2000,
      faktor_angsuran: 0,
      rate_asuransi_pct: 0,
      harga_bahan_bakar: 0,
      harga_pelumas: 0,
      biaya_perawatan_pct: 0,
      biaya_perbaikan_pct: 0,
      upah_operator: 0,
      upah_pembantu: 0,
      jumlah_pembantu: 0,
      faktor_efisiensi: 1,
    });

    // Depresiasi = (1M - 100jt) / (2000 x 5) = 900jt / 10.000 = 90.000/jam
    expect(result.nilai_sisa).toBe(100_000_000);
    expect(result.depresiasi_per_jam).toBe(90_000);
    expect(result.fixed_cost_per_hour).toBe(90_000);
    expect(result.calculated_hsd).toBe(90_000);
  });

  // ============================================================
  // Test 2: Fixed cost - pengembalian modal
  // ============================================================
  it('test 2: menghitung pengembalian modal dengan benar', () => {
    const result = calculateHsdAlat({
      harga_pokok: 1_000_000_000,
      nilai_sisa_pct: 10,
      umur_ekonomis_tahun: 5,
      jam_operasi_per_tahun: 2000,
      faktor_angsuran: 0.3,
      rate_asuransi_pct: 0,
      biaya_perawatan_pct: 0,
      biaya_perbaikan_pct: 0,
      upah_operator: 0,
      upah_pembantu: 0,
      jumlah_pembantu: 0,
      faktor_efisiensi: 1,
    });

    // Pengembalian = ((1M + 100jt)/2 x 0.3) / 2000 = (550jt x 0.3)/2000 = 82.500/jam
    expect(result.pengembalian_modal).toBe(82_500);
    // Fixed cost = 90.000 (depresiasi) + 82.500 = 172.500
    expect(result.fixed_cost_per_hour).toBe(172_500);
  });

  // ============================================================
  // Test 3: Fixed cost - asuransi & pajak
  // ============================================================
  it('test 3: menghitung asuransi + pajak dengan benar', () => {
    const result = calculateHsdAlat({
      harga_pokok: 1_000_000_000,
      nilai_sisa_pct: 0,
      umur_ekonomis_tahun: 1,
      jam_operasi_per_tahun: 2000,
      faktor_angsuran: 0,
      rate_asuransi_pct: 0.5,
      biaya_perawatan_pct: 0,
      biaya_perbaikan_pct: 0,
      upah_operator: 0,
      upah_pembantu: 0,
      jumlah_pembantu: 0,
      faktor_efisiensi: 1,
    });

    // Asuransi = (1M x 0.5%) / 2000 = 5jt/2000 = 2500/jam
    expect(result.asuransi_pajak).toBe(2_500);
    // Depresiasi = (1M - 0) / (2000 x 1) = 500.000/jam
    expect(result.depresiasi_per_jam).toBe(500_000);
    // Total fixed = 500.000 + 0 + 2.500 = 502.500
    expect(result.fixed_cost_per_hour).toBe(502_500);
  });

  // ============================================================
  // Test 4: Variable cost - bahan bakar + pelumas
  // ============================================================
  it('test 4: menghitung bahan bakar + pelumas dengan benar', () => {
    const result = calculateHsdAlat({
      harga_pokok: 0,
      nilai_sisa_pct: 0,
      umur_ekonomis_tahun: 5,
      jam_operasi_per_tahun: 2000,
      faktor_angsuran: 0,
      rate_asuransi_pct: 0,
      harga_bahan_bakar: 15_000,
      konsumsi_bahan_bakar: 15,
      harga_pelumas: 45_000,
      konsumsi_pelumas: 0.35,
      biaya_perawatan_pct: 0,
      biaya_perbaikan_pct: 0,
      upah_operator: 0,
      upah_pembantu: 0,
      jumlah_pembantu: 0,
      faktor_efisiensi: 1,
    });

    // BB = 15.000 x 15 = 225.000
    // Pelumas = 45.000 x 0.35 = 15.750
    expect(result.biaya_bahan_bakar).toBe(225_000);
    expect(result.biaya_pelumas).toBe(15_750);
    expect(result.variable_cost_per_hour).toBe(240_750);
  });

  // ============================================================
  // Test 5: Variable cost - perawatan + perbaikan
  // ============================================================
  it('test 5: menghitung perawatan + perbaikan dengan benar', () => {
    const result = calculateHsdAlat({
      harga_pokok: 1_000_000_000,
      nilai_sisa_pct: 0,
      umur_ekonomis_tahun: 10,
      jam_operasi_per_tahun: 2000,
      faktor_angsuran: 0,
      rate_asuransi_pct: 0,
      harga_bahan_bakar: 0,
      konsumsi_bahan_bakar: 0,
      harga_pelumas: 0,
      konsumsi_pelumas: 0,
      biaya_perawatan_pct: 5,
      biaya_perbaikan_pct: 3,
      upah_operator: 0,
      upah_pembantu: 0,
      jumlah_pembantu: 0,
      faktor_efisiensi: 1,
    });

    // Perawatan = (1M x 5%) / 2000 = 50jt/2000 = 25.000/jam
    // Perbaikan = (1M x 3%) / 2000 = 30jt/2000 = 15.000/jam
    expect(result.biaya_perawatan).toBe(25_000);
    expect(result.biaya_perbaikan).toBe(15_000);
    // Depresiasi = 1M / (2000 x 10) = 50.000/jam
    expect(result.depresiasi_per_jam).toBe(50_000);
    // Variable = 25.000 + 15.000 = 40.000
    expect(result.variable_cost_per_hour).toBe(40_000);
  });

  // ============================================================
  // Test 6: Variable cost - upah operator + pembantu
  // ============================================================
  it('test 6: menghitung upah operator + pembantu dengan benar', () => {
    const result = calculateHsdAlat({
      harga_pokok: 0,
      nilai_sisa_pct: 0,
      umur_ekonomis_tahun: 1,
      jam_operasi_per_tahun: 2000,
      faktor_angsuran: 0,
      rate_asuransi_pct: 0,
      harga_bahan_bakar: 0,
      konsumsi_bahan_bakar: 0,
      harga_pelumas: 0,
      konsumsi_pelumas: 0,
      biaya_perawatan_pct: 0,
      biaya_perbaikan_pct: 0,
      upah_operator: 35_000,
      upah_pembantu: 25_000,
      jumlah_pembantu: 2,
      faktor_efisiensi: 1,
    });

    // Upah = 35.000 + (25.000 x 2) = 85.000
    expect(result.biaya_upah).toBe(85_000);
    expect(result.variable_cost_per_hour).toBe(85_000);
  });

  // ============================================================
  // Test 7: Total HSD = (G + P) / efisiensi
  // ============================================================
  it('test 7: menghitung HSD final dengan efisiensi', () => {
    const result = calculateHsdAlat({
      harga_pokok: 1_000_000_000,
      nilai_sisa_pct: 10,
      umur_ekonomis_tahun: 5,
      jam_operasi_per_tahun: 2000,
      faktor_angsuran: 0.3,
      rate_asuransi_pct: 0.5,
      harga_bahan_bakar: 15_000,
      konsumsi_bahan_bakar: 15,
      harga_pelumas: 45_000,
      konsumsi_pelumas: 0.35,
      biaya_perawatan_pct: 5,
      biaya_perbaikan_pct: 3,
      upah_operator: 35_000,
      upah_pembantu: 25_000,
      jumlah_pembantu: 1,
      faktor_efisiensi: 0.83,
    });

    const expectedSubtotal = result.fixed_cost_per_hour + result.variable_cost_per_hour;
    const expectedFinal = expectedSubtotal / 0.83;

    expect(result.subtotal_hsd).toBeCloseTo(expectedSubtotal, 2);
    expect(result.calculated_hsd).toBeCloseTo(expectedFinal, 2);
    expect(result.calculated_hsd).toBeGreaterThan(result.subtotal_hsd);
  });

  // ============================================================
  // Test 8: Edge case - divide-by-zero guard
  // ============================================================
  it('test 8: tidak crash saat parameter = 0', () => {
    const result = calculateHsdAlat({
      harga_pokok: 0,
      nilai_sisa_pct: 0,
      umur_ekonomis_tahun: 0,
      jam_operasi_per_tahun: 0,
      faktor_angsuran: 0,
      rate_asuransi_pct: 0,
      harga_bahan_bakar: 0,
      konsumsi_bahan_bakar: 0,
      harga_pelumas: 0,
      konsumsi_pelumas: 0,
      biaya_perawatan_pct: 0,
      biaya_perbaikan_pct: 0,
      upah_operator: 0,
      upah_pembantu: 0,
      jumlah_pembantu: 0,
      faktor_efisiensi: 0,
    });

    expect(result.fixed_cost_per_hour).toBe(0);
    expect(result.variable_cost_per_hour).toBe(0);
    expect(result.calculated_hsd).toBe(0);
    expect(isFinite(result.calculated_hsd)).toBe(true);
  });
});

// ============================================================================
// Validator test
// ============================================================================
describe('validateHsdAlatParams', () => {
  it('test 9: menolak nilai di luar batas', () => {
    const errors = validateHsdAlatParams({
      nilai_sisa_pct: 60,
      faktor_angsuran: 2,
      faktor_efisiensi: 0.1,
    });
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some(e => e.includes('Nilai sisa'))).toBe(true);
    expect(errors.some(e => e.includes('Faktor angsuran'))).toBe(true);
    expect(errors.some(e => e.includes('Faktor efisiensi'))).toBe(true);
  });

  it('test 10: menerima nilai valid', () => {
    const errors = validateHsdAlatParams({
      nilai_sisa_pct: 10,
      faktor_angsuran: 0.3,
      faktor_efisiensi: 0.83,
      jam_operasi_per_tahun: 2000,
    });
    expect(errors).toEqual([]);
  });
});