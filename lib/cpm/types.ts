export type ConstraintType = 
  | 'ASAP'  // As Soon As Possible (default)
  | 'MSO'   // Must Start On
  | 'MFO'   // Must Finish On
  | 'SNET'  // Start No Earlier Than
  | 'SNLT'  // Start No Later Than
  | 'FNET'  // Finish No Earlier Than
  | 'FNLT'; // Finish No Later Than

export interface CPMInputTask {
  id: string;
  task_code: string;
  duration_days: number;
  dependencies: string[] | null;
  constraint_type?: string | null;
  constraint_date?: string | null;
}

export interface CPMOutputTask extends CPMInputTask {
  early_start: number;
  early_finish: number;
  late_start: number;
  late_finish: number;
  total_slack: number;
  free_slack: number;
  is_critical: boolean;
}

export interface CPMResult {
  ok: boolean;
  tasks: CPMOutputTask[];
  project_duration: number;
  critical_path: string[];
  error?: string;
}