export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  ON_HOLD = 'on_hold',
  COMPLETED = 'completed',
}

export const ALLOWED_STATUS_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  [TaskStatus.PENDING]: [TaskStatus.IN_PROGRESS],
  [TaskStatus.IN_PROGRESS]: [TaskStatus.ON_HOLD, TaskStatus.COMPLETED],
  [TaskStatus.ON_HOLD]: [TaskStatus.IN_PROGRESS],
  [TaskStatus.COMPLETED]: [],
};
