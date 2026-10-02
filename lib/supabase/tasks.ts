import { createClient } from './server';
import type { Database } from './types';

export type Task = Database['public']['Tables']['tasks']['Row'];

/**
 * Get all tasks untuk project, sorted by WBS hierarchy.
 */
export async function getTasksByProject(projectId: string): Promise<Task[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('project_id', projectId)
    .order('wbs', { ascending: true })
    .order('task_code', { ascending: true });

  if (error) {
    console.error('[getTasksByProject]', error.message);
    return [];
  }

  return data || [];
}

/**
 * Get single task by ID.
 */
export async function getTaskById(taskId: string): Promise<Task | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .single();

  if (error) {
    console.error('[getTaskById]', error.message);
    return null;
  }

  return data;
}