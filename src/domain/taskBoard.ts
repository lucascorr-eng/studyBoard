import type { Task, TaskStatus } from "./entities";
import type { ISODate } from "./types";

export const TASK_STATUSES: TaskStatus[] = ["PENDING", "DOING", "DONE"];

const priorityRank = { HIGH: 0, MEDIUM: 1, LOW: 2 } as const;

export function sortKanbanTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) =>
    priorityRank[a.priority] - priorityRank[b.priority]
    || a.dueDate.localeCompare(b.dueDate)
    || a.createdAt.localeCompare(b.createdAt)
    || a.id.localeCompare(b.id),
  );
}

export function getTasksForWeek(tasks: Task[], weekStartDate: ISODate): Task[] {
  return sortKanbanTasks(tasks.filter((task) => task.weekStartDate === weekStartDate));
}

export function groupTasksByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  const sorted = sortKanbanTasks(tasks);
  return {
    PENDING: sorted.filter((task) => task.status === "PENDING"),
    DOING: sorted.filter((task) => task.status === "DOING"),
    DONE: sorted.filter((task) => task.status === "DONE"),
  };
}
