// ============================================================
// Portfolio Resource Capacity types
// ============================================================

export interface ResourceFamilyRow {
  family_key: string;
  family_name: string;
  category: string;
  unit: string | null;
  total_units: number;
  total_cost: number;
  project_count: number;
  projects: string[];
  weekly: number[];
  peak_week_idx: number;
  peak_units: number;
  assignment_count: number;
}

export interface PortfolioResourceWeek {
  week_start: string;
  week_label: string;
}

export interface PortfolioResourceData {
  generated_at: string;
  period_label: string;
  weeks: PortfolioResourceWeek[];
  families: ResourceFamilyRow[];
  by_category: {
    upah: { family_count: number; total_units: number; total_cost: number };
    bahan: { family_count: number; total_units: number; total_cost: number };
    alat: { family_count: number; total_units: number; total_cost: number };
    other: { family_count: number; total_units: number; total_cost: number };
  };
  top_overlap: ResourceFamilyRow[];
}