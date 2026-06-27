export type TaskStatus = 'PENDING' | 'DOING' | 'DONE';

export interface ITask {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate: string;       // Formato ISO: YYYY-MM-DD
  weekNumber: number;
  monthNumber: number;
  yearNumber: number;
  createdAt: string;     // ISO Timestamp UTC
}

export type CreateTaskInput = Omit<ITask, 'id' | 'createdAt'>;

export function isTaskStatus(value: unknown): value is TaskStatus {
  return value === 'PENDING' || value === 'DOING' || value === 'DONE';
}

export function isPriority(value: unknown): value is 'LOW' | 'MEDIUM' | 'HIGH' {
  return value === 'LOW' || value === 'MEDIUM' || value === 'HIGH';
}

export function isTask(value: unknown): value is ITask {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    (t.description === undefined || typeof t.description === 'string' || t.description === null) &&
    isTaskStatus(t.status) &&
    isPriority(t.priority) &&
    typeof t.dueDate === 'string' &&
    typeof t.weekNumber === 'number' &&
    typeof t.monthNumber === 'number' &&
    typeof t.yearNumber === 'number' &&
    typeof t.createdAt === 'string'
  );
}

export function isTaskArray(value: unknown): value is ITask[] {
  return Array.isArray(value) && value.every(isTask);
}

