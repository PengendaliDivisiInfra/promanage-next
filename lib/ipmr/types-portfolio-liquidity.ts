// ============================================================
// Portfolio Liquidity Calendar types
// ============================================================

export interface LiquidityMonth {
  month_key: string;
  month_label: string;
  is_past: boolean;
  is_current: boolean;
  planned_cash_out: number;
  actual_cash_out: number;
  forecast_cash_out: number;
  cumulative_planned: number;
  cumulative_actual: number;
  cumulative_forecast: number;
  project_count: number;
}

export interface LiquidityProjectBreakdown {
  project_id: string;
  project_name: string;
  project_code: string;
  bac: number;
  monthly_planned: number[];
  monthly_actual: number[];
}

export interface PortfolioLiquidityData {
  generated_at: string;
  period_label: string;
  months: LiquidityMonth[];
  current_month_key: string;
  projects: LiquidityProjectBreakdown[];
  totals: {
    total_planned: number;
    total_actual: number;
    total_forecast: number;
    peak_month_key: string;
    peak_month_value: number;
    avg_monthly: number;
  };
}