// ============================================================================
// AHSP TYPES
// ============================================================================

export type ComponentType = 'Bahan' | 'Upah' | 'Alat';

export type SDACategory =
  | 'Komponen Dasar' | 'Bendung' | 'Irigasi' | 'Air Baku'
  | 'Pengendalian Banjir' | 'Pantai' | 'Drainase' | 'Embung'
  | 'Bangunan Air Lainnya' | 'Lain-lain';

export const SDA_CATEGORIES: SDACategory[] = [
  'Komponen Dasar', 'Bendung', 'Irigasi', 'Air Baku',
  'Pengendalian Banjir', 'Pantai', 'Drainase', 'Embung',
  'Bangunan Air Lainnya', 'Lain-lain',
];

export interface MasterAHSP {
  id: string;
  org_id: string;
  ahsp_code: string;
  description: string;
  unit: string;
  sda_category: string | null;
  overhead_pct: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AHSPComponent {
  id: string;
  ahsp_id: string;
  hsd_id: string;
  component_type: ComponentType;
  coefficient: number;
  created_at: string;
}

export interface AHSPComponentWithHSD extends AHSPComponent {
  hsd: {
    id: string;
    code: string;
    name: string;
    unit: string;
    base_price: number;
    actual_price: number;
    category: string;
  };
}

export interface AHSPWithComponents extends MasterAHSP {
  components: AHSPComponentWithHSD[];
  base_hsp: number;
  actual_hsp: number;
  overhead_base: number;
  overhead_actual: number;
  total_hsp_base: number;
  total_hsp_actual: number;
  deviation_pct: number;
}

export interface HSDAlatDetail {
  id: string;
  hsd_id: string;
  depreciation: number;
  insurance: number;
  tax: number;
  hours_per_year: number;
  fuel: number;
  oil: number;
  maintenance: number;
  operator_wage: number;
  helper_wage: number;
  efficiency_factor: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface HSDAlatCalculated extends HSDAlatDetail {
  fixed_cost_per_hour: number;
  variable_cost_per_hour: number;
  total_per_hour: number;
  hsd_final: number;
}

// ============================================================================
// CALCULATOR FUNCTIONS
// ============================================================================
export function calculateHSP(
  components: { coefficient: number; base_price: number; actual_price: number }[],
  overheadPct: number
) {
  const base_hsp = components.reduce((sum, c) => sum + c.coefficient * c.base_price, 0);
  const actual_hsp = components.reduce((sum, c) => sum + c.coefficient * c.actual_price, 0);
  const overhead_base = base_hsp * (overheadPct / 100);
  const overhead_actual = actual_hsp * (overheadPct / 100);
  const total_hsp_base = base_hsp + overhead_base;
  const total_hsp_actual = actual_hsp + overhead_actual;
  const deviation_pct = base_hsp > 0 ? ((actual_hsp - base_hsp) / base_hsp) * 100 : 0;
  return { base_hsp, actual_hsp, overhead_base, overhead_actual, total_hsp_base, total_hsp_actual, deviation_pct };
}

export function calculateHSDAlat(detail: Partial<HSDAlatDetail>): HSDAlatCalculated {
  const d = {
    depreciation: detail.depreciation || 0,
    insurance: detail.insurance || 0,
    tax: detail.tax || 0,
    hours_per_year: detail.hours_per_year || 2000,
    fuel: detail.fuel || 0,
    oil: detail.oil || 0,
    maintenance: detail.maintenance || 0,
    operator_wage: detail.operator_wage || 0,
    helper_wage: detail.helper_wage || 0,
    efficiency_factor: detail.efficiency_factor || 1.0,
  };
  const fixed_cost_per_hour = d.hours_per_year > 0 ? (d.depreciation + d.insurance + d.tax) / d.hours_per_year : 0;
  const variable_cost_per_hour = d.fuel + d.oil + d.maintenance + d.operator_wage + d.helper_wage;
  const total_per_hour = fixed_cost_per_hour + variable_cost_per_hour;
  const hsd_final = d.efficiency_factor > 0 ? total_per_hour / d.efficiency_factor : total_per_hour;
  return { ...(detail as HSDAlatDetail), fixed_cost_per_hour, variable_cost_per_hour, total_per_hour, hsd_final };
}