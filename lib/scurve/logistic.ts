// S-Curve Theoretical + Deviation Detection + Fase Indicator
// Reference: Logistic Function f(x) = L / (1 + e^(-k(x - x0)))

export interface LogisticFit {
  L: number;
  k: number;
  x0: number;
  curve: number[];
  sse: number;
}

// -- Fit logistic curve ke data (grid search sederhana) --
export function fitLogistic(data: number[]): LogisticFit {
  var n = data.length;
  if (n < 3) {
    return { L: 0, k: 0, x0: 0, curve: data.slice(), sse: 0 };
  }

  var L = 0;
  for (var i = 0; i < n; i++) {
    if (data[i] > L) L = data[i];
  }
  if (L <= 0) return { L: 0, k: 0, x0: 0, curve: data.slice(), sse: 0 };

  var bestK = 0.3;
  var bestX0 = n / 2;
  var bestSse = Infinity;
  var bestCurve: number[] = [];

  for (var k = 0.1; k <= 1.0; k += 0.05) {
    for (var x0 = n * 0.2; x0 <= n * 0.8; x0 += 0.5) {
      var curve: number[] = [];
      var sse = 0;
      for (var j = 0; j < n; j++) {
        var v = L / (1 + Math.exp(-k * (j - x0)));
        curve.push(v);
        var diff = v - data[j];
        sse += diff * diff;
      }
      if (sse < bestSse) {
        bestSse = sse;
        bestK = k;
        bestX0 = x0;
        bestCurve = curve;
      }
    }
  }

  return { L: L, k: bestK, x0: bestX0, curve: bestCurve, sse: bestSse };
}

// -- Compute deviation (%) = ((ev - pv) / pv) * 100 --
export function computeDeviation(pv: number[], ev: number[]): number[] {
  var result: number[] = [];
  for (var i = 0; i < pv.length; i++) {
    var p = pv[i];
    var e = ev[i] || 0;
    result.push(p === 0 ? 0 : ((e - p) / p) * 100);
  }
  return result;
}

// -- Find inflection point (max slope) --
export function findInflection(data: number[]): number {
  if (data.length < 3) return 0;
  var maxSlope = -Infinity;
  var idx = 0;
  for (var i = 1; i < data.length - 1; i++) {
    var slope = data[i + 1] - data[i - 1];
    if (slope > maxSlope) {
      maxSlope = slope;
      idx = i;
    }
  }
  return idx;
}

// -- Compute 3 fase boundaries based on x0 --
export interface PhaseRanges {
  slowStart: [number, number];
  rapidGrowth: [number, number];
  taperingOff: [number, number];
}

export function computePhases(x0: number, length: number): PhaseRanges {
  var buffer = length * 0.15;
  return {
    slowStart: [0, Math.max(1, Math.round(x0 - buffer))],
    rapidGrowth: [
      Math.max(0, Math.round(x0 - buffer)),
      Math.min(length - 1, Math.round(x0 + buffer)),
    ],
    taperingOff: [Math.min(length - 1, Math.round(x0 + buffer)), length - 1],
  };
}

// -- Detect critical deviations --
export interface DeviationFlag {
  weekIdx: number;
  label: string;
  pv: number;
  ev: number;
  deviation: number;
  severity: 'warning' | 'critical';
}

export function detectDeviations(
  pv: number[],
  ev: number[],
  labels: string[]
): DeviationFlag[] {
  var flags: DeviationFlag[] = [];
  for (var i = 0; i < pv.length; i++) {
    var p = pv[i] || 0;
    var e = ev[i] || 0;
    if (p === 0) continue;

    var dev = ((e - p) / p) * 100;
    if (dev < -10) {
      flags.push({
        weekIdx: i,
        label: labels[i] || 'Minggu ' + (i + 1),
        pv: p,
        ev: e,
        deviation: dev,
        severity: 'critical',
      });
    } else if (dev < -5) {
      flags.push({
        weekIdx: i,
        label: labels[i] || 'Minggu ' + (i + 1),
        pv: p,
        ev: e,
        deviation: dev,
        severity: 'warning',
      });
    }
  }
  return flags;
}