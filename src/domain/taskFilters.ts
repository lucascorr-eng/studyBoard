import type { Task } from "./entities";
import { getWeekOwnerMonth, getWeekStart } from "./calendarWeek";
import type { ISODate, YearMonth } from "./types";

export const filterTasksByWeek = (tasks: Task[], date: ISODate): Task[] => {
  const weekStart = getWeekStart(date);
  return tasks.filter((task) => task.weekStartDate === weekStart);
};

export const filterTasksByPlanningMonth = (tasks: Task[], month: YearMonth): Task[] =>
  tasks.filter((task) => getWeekOwnerMonth(task.weekStartDate) === month);
