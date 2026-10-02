export interface CPMInputTask {
  id: string;
  task_code: string;
  duration_days: number;
  dependencies: string[] | null; // Allow null dari DB
  constraint_type?: string | null; // Allow null dari DB
  constraint_date?: string | null; // Allow null dari DB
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