import { describe, it, expect } from 'vitest';
import {
  hitungReynolds,
  hitungFrictionFactor,
  hitungVelocity,
  hitungMajorLoss,
  hitungMinorLoss,
  hitungStaticHead,
  calculateHeadLoss,
  buildSystemCurve,
  findOperatingPoint,
} from '@/lib/pompa/head-loss';
import {
  DEFAULT_POMPA,
  DEFAULT_FLUIDA,
  DEFAULT_STATIC_HEAD,
} from '@/lib/pompa/types';

describe('hitungReynolds', () => {
  it('test 1: Re = rho*v*D/mu - air @20C', () => {
    // rho=998, v=1, D=0.1, mu=0.001002
    // Re = (998 * 1 * 0.1) / 0.001002 = 99602.79...
    const re = hitungReynolds(998, 1, 0.1, 0.001002);
    expect(re).toBeCloseTo(99601, -2);
  });

  it('test 2: Re = 0 saat mu = 0', () => {
    const re = hitungReynolds(998, 1, 0.1, 0);
    expect(re).toBe(0);
  });
});

describe('hitungFrictionFactor', () => {
  it('test 3: laminar - f = 64/Re saat Re < 2300', () => {
    const result = hitungFrictionFactor(1000, 0.000045, 0.1);
    expect(result.regime).toBe('laminar');
    expect(result.f).toBeCloseTo(64 / 1000, 4);
  });

  it('test 4: turbulen - Swamee-Jain', () => {
    const result = hitungFrictionFactor(100000, 0.000045, 0.1);
    expect(result.regime).toBe('turbulen');
    // Swamee-Jain: f ≈ 0.0179 untuk Re=1e5, epsilon/D=0.00045
    expect(result.f).toBeGreaterThan(0.01);
    expect(result.f).toBeLessThan(0.03);
  });
});

describe('hitungVelocity', () => {
  it('test 5: v = Q / A untuk D=0.1, Q=10 m3/jam', () => {
    // Q = 10/3600 = 0.002778 m3/s
    // A = pi/4 * 0.01 = 0.007854 m2
    // v = 0.002778 / 0.007854 = 0.3537
    const v = hitungVelocity(10, 0.1);
    expect(v).toBeCloseTo(0.354, 2);
  });
});

describe('hitungMajorLoss', () => {
  it('test 6: Darcy-Weisbach - hf = f * (L/D) * (v^2/2g)', () => {
    // f=0.02, L=100, D=0.1, v=2
    // hf = 0.02 * 10 * (4/19.6133) = 0.2 * 0.20394 = 0.04079 m
    const hf = hitungMajorLoss(0.02, 100, 0.1, 2);
    expect(hf).toBeCloseTo(4.0788, 3);
  });
});

describe('hitungMinorLoss', () => {
  it('test 7: hm = sum(K) * (v^2/2g)', () => {
    // K=2, v=2, vHead = 0.20394
    // hm = 2 * 0.20394 = 0.40788
    const hm = hitungMinorLoss(2, 2);
    expect(hm).toBeCloseTo(0.408, 3);
  });
});

describe('hitungStaticHead', () => {
  it('test 8: H_static = delta_z + (P2-P1)/(rho*g)', () => {
    // delta_z=5, p1=1 atm, p2=1 atm -> pressure diff = 0
    const h = hitungStaticHead(5, 1, 1, 998);
    expect(h).toBeCloseTo(5, 2);

    // delta_z=5, p1=1, p2=2 -> dP = 101325 Pa
    // pressureHead = 101325 / (998*9.80665) = 10.35 m
    // H = 5 + 10.35 = 15.35
    const h2 = hitungStaticHead(5, 1, 2, 998);
    expect(h2).toBeCloseTo(15.35, 1);
  });
});

describe('calculateHeadLoss - integration', () => {
  it('test 9: hitung full dengan 1 pipa + 3 fitting', () => {
    const result = calculateHeadLoss({
      pompa: DEFAULT_POMPA,
      pipa: [
        {
          id: '1',
          nama: 'Pipa Utama',
          diameter: 0.1,
          panjang: 100,
          material: 'PVC',
          roughness: 0.0000015,
        },
      ],
      fitting: [
        { id: '1', jenis: 'Elbow 90 (long radius)', jumlah: 2, K: 0.9 },
        { id: '2', jenis: 'Gate valve (open)', jumlah: 1, K: 0.2 },
      ],
      fluida: DEFAULT_FLUIDA,
      static_head: DEFAULT_STATIC_HEAD,
      debit: 50,   // 50 m3/jam
    });

    expect(result.kecepatan).toBeGreaterThan(0);
    expect(result.reynolds).toBeGreaterThan(0);
    expect(result.total_head).toBeGreaterThan(result.static_head);
    expect(result.major_loss).toBeGreaterThan(0);
    expect(result.minor_loss).toBeGreaterThan(0);
    expect(result.details.length).toBeGreaterThan(0);
  });
});

describe('buildSystemCurve + findOperatingPoint', () => {
  it('test 10: system curve dan operating point', () => {
    const curve = buildSystemCurve(
      {
        pompa: DEFAULT_POMPA,
        pipa: [
          {
            id: '1',
            nama: 'Pipa Utama',
            diameter: 0.1,
            panjang: 100,
            material: 'PVC',
            roughness: 0.0000015,
          },
        ],
        fitting: [
          { id: '1', jenis: 'Elbow 90 (long radius)', jumlah: 2, K: 0.9 },
        ],
        fluida: DEFAULT_FLUIDA,
        static_head: DEFAULT_STATIC_HEAD,
      },
      200,
      20
    );

    expect(curve.length).toBe(21);
    // System curve monotonik naik
    for (let i = 1; i < curve.length; i++) {
      expect(curve[i].h).toBeGreaterThanOrEqual(curve[i - 1].h);
    }

    const op = findOperatingPoint(curve, DEFAULT_POMPA);
    expect(op.found).toBe(true);
    expect(op.q).toBeGreaterThan(0);
    expect(op.h).toBeGreaterThan(0);
  });
});