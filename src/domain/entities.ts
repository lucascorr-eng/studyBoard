import { isEntityId, isISODate, isISODateTime, isYearMonth, type EntityId, type ISODate, type ISODateTime, type YearMonth } from "./types";

export type Priority = "LOW" | "MEDIUM" | "HIGH";
export type TaskStatus = "PENDING" | "DOING" | "DONE";
export type ThemePreference = "LIGHT" | "DARK" | "SYSTEM";
export type FocusMode = "POMODORO" | "STOPWATCH";

interface Timestamped { createdAt: ISODateTime; updatedAt: ISODateTime }
interface Owned { userId: EntityId }

export interface User extends Timestamped { id: EntityId; displayName: string; email: string }
export interface UserPreferences { userId: EntityId; theme: ThemePreference; dailyFocusGoalMinutes: number; pomodoroWorkMinutes: number; pomodoroShortBreakMinutes: number; updatedAt: ISODateTime }
export interface MonthlyGoal extends Timestamped, Owned { id: EntityId; month: YearMonth; text: string; completed: boolean }
export interface ImportantDate extends Timestamped, Owned { id: EntityId; title: string; date: ISODate; priority: Priority }
export interface Task extends Timestamped, Owned { id: EntityId; title: string; description?: string; dueDate: ISODate; status: TaskStatus; priority: Priority; weekStartDate: ISODate }
export interface DailyChecklistItem extends Timestamped, Owned { id: EntityId; date: ISODate; text: string; completed: boolean }
export interface FocusSession extends Timestamped, Owned { id: EntityId; mode: FocusMode; startedAt: ISODateTime; endedAt: ISODateTime; durationSeconds: number }

type RecordValue = Record<string, unknown>;
const isRecord = (value: unknown): value is RecordValue => Boolean(value) && typeof value === "object";
const isNonEmptyString = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const hasTimestamps = (value: RecordValue) => isISODateTime(value.createdAt) && isISODateTime(value.updatedAt);
const hasOwner = (value: RecordValue) => isEntityId(value.userId);
export const isPriority = (value: unknown): value is Priority => value === "LOW" || value === "MEDIUM" || value === "HIGH";
export const isTaskStatus = (value: unknown): value is TaskStatus => value === "PENDING" || value === "DOING" || value === "DONE";

export function isUser(value: unknown): value is User {
  return isRecord(value) && isEntityId(value.id) && isNonEmptyString(value.displayName) && isNonEmptyString(value.email) && hasTimestamps(value);
}
export function isUserPreferences(value: unknown): value is UserPreferences {
  return isRecord(value) && hasOwner(value) && ["LIGHT", "DARK", "SYSTEM"].includes(String(value.theme)) && Number.isFinite(value.dailyFocusGoalMinutes) && Number(value.dailyFocusGoalMinutes) > 0 && Number.isFinite(value.pomodoroWorkMinutes) && Number(value.pomodoroWorkMinutes) > 0 && Number.isFinite(value.pomodoroShortBreakMinutes) && Number(value.pomodoroShortBreakMinutes) > 0 && isISODateTime(value.updatedAt);
}
export function isMonthlyGoal(value: unknown): value is MonthlyGoal {
  return isRecord(value) && isEntityId(value.id) && hasOwner(value) && isYearMonth(value.month) && isNonEmptyString(value.text) && typeof value.completed === "boolean" && hasTimestamps(value);
}
export function isImportantDate(value: unknown): value is ImportantDate {
  return isRecord(value) && isEntityId(value.id) && hasOwner(value) && isNonEmptyString(value.title) && isISODate(value.date) && isPriority(value.priority) && hasTimestamps(value);
}
export function isTask(value: unknown): value is Task {
  return isRecord(value) && isEntityId(value.id) && hasOwner(value) && isNonEmptyString(value.title) && (value.description === undefined || typeof value.description === "string") && isISODate(value.dueDate) && isTaskStatus(value.status) && isPriority(value.priority) && isISODate(value.weekStartDate) && hasTimestamps(value);
}
export function isDailyChecklistItem(value: unknown): value is DailyChecklistItem {
  return isRecord(value) && isEntityId(value.id) && hasOwner(value) && isISODate(value.date) && isNonEmptyString(value.text) && typeof value.completed === "boolean" && hasTimestamps(value);
}
export function isFocusSession(value: unknown): value is FocusSession {
  return isRecord(value) && isEntityId(value.id) && hasOwner(value) && (value.mode === "POMODORO" || value.mode === "STOPWATCH") && isISODateTime(value.startedAt) && isISODateTime(value.endedAt) && Number.isInteger(value.durationSeconds) && Number(value.durationSeconds) >= 0 && hasTimestamps(value);
}
