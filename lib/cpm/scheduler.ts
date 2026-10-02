import type { CPMInputTask, CPMOutputTask, CPMResult } from './types';

// Helper: Convert date string to day offset from project start
function dateToOffset(dateStr: string, projectStart: Date): number {
  const d = new Date(dateStr);
  const diffTime = d.getTime() - projectStart.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Helper: Convert day offset back to date string
export function offsetToDate(offset: number, projectStart: Date): string {
  const d = new Date(projectStart);
  d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
}

export function calculateCPM(
  inputTasks: CPMInputTask[],
  projectStartDate: string
): CPMResult {
  if (inputTasks.length === 0) {
    return { ok: false, tasks: [], project_duration: 0, critical_path: [], error: 'No tasks provided' };
  }

  const projectStart = new Date(projectStartDate);
  const taskMap = new Map<string, CPMOutputTask>();
  const taskCodes = inputTasks.map(t => t.task_code);

  // Initialize output tasks
  inputTasks.forEach(task => {
    taskMap.set(task.task_code, {
      ...task,
      early_start: 0,
      early_finish: 0,
      late_start: 0,
      late_finish: 0,
      total_slack: 0,
      free_slack: 0,
      is_critical: false,
    });
  });

  // 1. FORWARD PASS (ES & EF)
  const visited = new Set<string>();
  const visiting = new Set<string>();
  const sortedTasks: string[] = [];

  function visit(code: string) {
    if (visited.has(code)) return;
    if (visiting.has(code)) throw new Error(`Cycle detected involving task ${code}`);
    
    visiting.add(code);
    const task = taskMap.get(code);
    if (task && task.dependencies) {
      task.dependencies.forEach(dep => {
        if (taskMap.has(dep)) visit(dep);
      });
    }
    visiting.delete(code);
    visited.add(code);
    sortedTasks.push(code);
  }

  try {
    taskCodes.forEach(code => visit(code));
  } catch (err: any) {
    return { ok: false, tasks: [], project_duration: 0, critical_path: [], error: err.message };
  }

  // Calculate ES & EF in topological order
  sortedTasks.forEach(code => {
    const task = taskMap.get(code)!;
    let maxEF = 0;

    if (task.dependencies && task.dependencies.length > 0) {
      task.dependencies.forEach(depCode => {
        const depTask = taskMap.get(depCode);
        if (depTask) {
          maxEF = Math.max(maxEF, depTask.early_finish);
        }
      });
    }

    task.early_start = maxEF;
    
    // Handle Constraints
    if (task.constraint_type === 'MSO' && task.constraint_date) {
      const offset = dateToOffset(task.constraint_date, projectStart);
      task.early_start = Math.max(task.early_start, offset);
    } else if (task.constraint_type === 'SNET' && task.constraint_date) {
      const offset = dateToOffset(task.constraint_date, projectStart);
      task.early_start = Math.max(task.early_start, offset);
    }

    task.early_finish = task.early_start + task.duration_days;
  });

  // Project Duration
  const projectDuration = Math.max(...Array.from(taskMap.values()).map(t => t.early_finish));

  // 2. BACKWARD PASS (LS & LF)
  const reverseSorted = [...sortedTasks].reverse();

  reverseSorted.forEach(code => {
    const task = taskMap.get(code)!;
    let minLS = projectDuration;

    const successors = Array.from(taskMap.values()).filter(t => 
      t.dependencies && t.dependencies.includes(code)
    );

    if (successors.length > 0) {
      successors.forEach(succ => {
        minLS = Math.min(minLS, succ.late_start);
      });
    }

    task.late_finish = minLS;
    task.late_start = task.late_finish - task.duration_days;

    if (task.constraint_type === 'MFO' && task.constraint_date) {
      const offset = dateToOffset(task.constraint_date, projectStart);
      task.late_finish = Math.min(task.late_finish, offset);
      task.late_start = task.late_finish - task.duration_days;
    }
  });

  // 3. CALCULATE SLACK & CRITICAL PATH
  const criticalPath: string[] = [];

  Array.from(taskMap.values()).forEach(task => {
    task.total_slack = task.late_start - task.early_start;
    task.is_critical = task.total_slack <= 0;

    const successors = Array.from(taskMap.values()).filter(t => 
      t.dependencies && t.dependencies.includes(task.task_code)
    );
    if (successors.length > 0) {
      const minSuccES = Math.min(...successors.map(s => s.early_start));
      task.free_slack = minSuccES - task.early_finish;
    } else {
      task.free_slack = projectDuration - task.early_finish;
    }

    if (task.is_critical) {
      criticalPath.push(task.task_code);
    }
  });

  return {
    ok: true,
    tasks: Array.from(taskMap.values()),
    project_duration: projectDuration,
    critical_path: criticalPath,
  };
}