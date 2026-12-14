import { apiClient } from './auth';

export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: number;
  title: string;
  description: string | null;
  category: string;
  priority: TaskPriority;
  due_date: string | null;
  completed: boolean;
  completed_at: string | null;
}

export interface TaskFilters {
  category?: string;
  priority?: TaskPriority;
  completed?: boolean;
}

export interface TaskInput {
  title: string;
  description?: string;
  category: string;
  priority: TaskPriority;
  due_date?: string;
}

export async function fetchTasks(filters: TaskFilters = {}): Promise<Task[]> {
  const { data } = await apiClient.get<Task[]>('/api/tasks', { params: filters });
  return data;
}

export async function createTask(input: TaskInput): Promise<Task> {
  const { data } = await apiClient.post<Task>('/api/tasks', input);
  return data;
}

type TaskUpdate = Partial<Omit<TaskInput, 'description' | 'due_date'>> & {
  description?: string | null;
  due_date?: string | null;
  completed?: false;
};

export async function updateTask(taskId: number, input: TaskUpdate): Promise<Task> {
  const { data } = await apiClient.put<Task>(`/api/tasks/${taskId}`, input);
  return data;
}

export async function deleteTask(taskId: number): Promise<void> {
  await apiClient.delete(`/api/tasks/${taskId}`);
}
