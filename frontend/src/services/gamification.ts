import { apiClient } from './auth';
import type { AuthUser } from './auth';

export interface UserBadge {
  code: string;
  name: string;
  description: string;
  earned_at: string;
}

export interface UserProfile extends AuthUser {
  badges: UserBadge[];
}

export interface CompleteTaskResponse {
  task: {
    id: number;
    completed: boolean;
    completed_at: string | null;
  };
  points_awarded: number;
  reward: {
    id: number;
    user_id: number;
    task_id: number;
    points: number;
    earned_at: string;
  };
  user: {
    total_points: number;
    current_level: number;
  };
  new_badges: UserBadge[];
}

export async function completeTask(taskId: number, timezone = Intl.DateTimeFormat().resolvedOptions().timeZone): Promise<CompleteTaskResponse> {
  const { data } = await apiClient.post<CompleteTaskResponse>(
    `/api/tasks/${taskId}/complete?timezone=${encodeURIComponent(timezone)}`,
  );
  return data;
}

export async function fetchProfile(): Promise<UserProfile> {
  const { data } = await apiClient.get<UserProfile>('/api/user/profile');
  return data;
}
