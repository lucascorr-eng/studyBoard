import { getLastDateOfMonth, getPreviousMonth } from "./calendarMonth";
import { addDays, getPreviousWeekStart } from "./calendarWeek";
import type { FocusSession } from "./entities";
import type { ISODate, ISODateTime, YearMonth } from "./types";

export const DEFAULT_DAILY_GOAL_SECONDS = 120 * 60;

export interface DailyFocusTotal { date: ISODate; seconds: number }
export type Comparison = { kind: "NEUTRAL" | "NEW" | "PERCENT"; percent: number | null };
export interface ReportSnapshot {
  month: YearMonth;
  weekStart: ISODate;
  selectedDate: ISODate;
  dailyGoalSeconds: number;
  monthSeconds: number;
  previousMonthSeconds: number;
  monthComparison: Comparison;
  weekSeconds: number;
  previousWeekSeconds: number;
  weekComparison: Comparison;
  daySeconds: number;
  dayGoalPercent: number;
  goalDays: number;
  longestStreak: number;
  bestDay: DailyFocusTotal | null;
  dailyTotals: DailyFocusTotal[];
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();
function localDateAt(epochMs: number, timeZone: string): ISODate {
  let formatter = formatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
    formatterCache.set(timeZone, formatter);
  }
  const parts = formatter.formatToParts(new Date(epochMs));
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}` as ISODate;
}

/** Allocates the persisted active seconds proportionally across the civil days touched by a session. */
export function splitSessionByCivilDay(session: FocusSession): DailyFocusTotal[] {
  const start = Date.parse(session.startedAt);
  const end = Date.parse(session.endedAt);
  if (end <= start) return [{ date: localDateAt(start, session.timeZone), seconds: session.durationSeconds }];

  const wallSeconds = Math.max(1, Math.round((end - start) / 1000));
  const spans: Array<{ date: ISODate; wallSeconds: number }> = [];
  let cursor = start;
  while (cursor < end) {
    const date = localDateAt(cursor, session.timeZone);
    let low = cursor + 1;
    let high = end;
    if (localDateAt(end - 1, session.timeZone) !== date) {
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        if (localDateAt(mid, session.timeZone) === date) low = mid + 1;
        else high = mid;
      }
    }
    const boundary = Math.min(low === cursor + 1 && localDateAt(end - 1, session.timeZone) === date ? end : low, end);
    spans.push({ date, wallSeconds: Math.max(1, Math.round((boundary - cursor) / 1000)) });
    cursor = boundary;
  }

  let assigned = 0;
  return spans.map((span, index) => {
    const seconds = index === spans.length - 1
      ? session.durationSeconds - assigned
      : Math.floor(session.durationSeconds * span.wallSeconds / wallSeconds);
    assigned += seconds;
    return { date: span.date, seconds };
  });
}

export function aggregateSessionsByDay(sessions: FocusSession[]): Map<ISODate, number> {
  const totals = new Map<ISODate, number>();
  for (const session of sessions) {
    for (const part of splitSessionByCivilDay(session)) totals.set(part.date, (totals.get(part.date) ?? 0) + part.seconds);
  }
  return totals;
}

function datesBetween(start: ISODate, end: ISODate): ISODate[] {
  const dates: ISODate[] = [];
  for (let date = start; date <= end; date = addDays(date, 1)) dates.push(date);
  return dates;
}

function sumRange(totals: Map<ISODate, number>, start: ISODate, end: ISODate): number {
  return datesBetween(start, end).reduce((sum, date) => sum + (totals.get(date) ?? 0), 0);
}

export function comparePeriods(current: number, previous: number): Comparison {
  if (current === 0 && previous === 0) return { kind: "NEUTRAL", percent: 0 };
  if (previous === 0) return { kind: "NEW", percent: null };
  return { kind: "PERCENT", percent: Math.round(((current - previous) / previous) * 100) };
}

export function buildReportSnapshot(sessions: FocusSession[], month: YearMonth, weekStart: ISODate, selectedDate: ISODate, dailyGoalSeconds = DEFAULT_DAILY_GOAL_SECONDS): ReportSnapshot {
  const totals = aggregateSessionsByDay(sessions);
  const monthStart = `${month}-01` as ISODate;
  const monthEnd = getLastDateOfMonth(month);
  const previousMonth = getPreviousMonth(month);
  const previousMonthStart = `${previousMonth}-01` as ISODate;
  const previousMonthEnd = getLastDateOfMonth(previousMonth);
  const previousWeekStart = getPreviousWeekStart(weekStart);
  const dailyTotals = datesBetween(monthStart, monthEnd).map((date) => ({ date, seconds: totals.get(date) ?? 0 }));
  const monthSeconds = sumRange(totals, monthStart, monthEnd);
  const previousMonthSeconds = sumRange(totals, previousMonthStart, previousMonthEnd);
  const weekSeconds = sumRange(totals, weekStart, addDays(weekStart, 6));
  const previousWeekSeconds = sumRange(totals, previousWeekStart, addDays(previousWeekStart, 6));
  const qualifying = dailyTotals.map((day) => day.seconds >= dailyGoalSeconds);
  let longestStreak = 0;
  let streak = 0;
  for (const reached of qualifying) { streak = reached ? streak + 1 : 0; longestStreak = Math.max(longestStreak, streak); }
  const bestDay = dailyTotals.reduce<DailyFocusTotal | null>((best, day) => day.seconds > 0 && (!best || day.seconds > best.seconds) ? day : best, null);
  const daySeconds = totals.get(selectedDate) ?? 0;
  return {
    month, weekStart, selectedDate, dailyGoalSeconds, monthSeconds, previousMonthSeconds,
    monthComparison: comparePeriods(monthSeconds, previousMonthSeconds), weekSeconds, previousWeekSeconds,
    weekComparison: comparePeriods(weekSeconds, previousWeekSeconds), daySeconds,
    dayGoalPercent: Math.round((daySeconds / dailyGoalSeconds) * 100),
    goalDays: qualifying.filter(Boolean).length, longestStreak, bestDay, dailyTotals,
  };
}

export function getReportQueryWindow(month: YearMonth, weekStart: ISODate): { start: ISODateTime; end: ISODateTime } {
  const previousMonth = getPreviousMonth(month);
  const firstCivilDate = (`${previousMonth}-01` < getPreviousWeekStart(weekStart) ? `${previousMonth}-01` : getPreviousWeekStart(weekStart)) as ISODate;
  const lastCivilDate = (getLastDateOfMonth(month) > addDays(weekStart, 6) ? getLastDateOfMonth(month) : addDays(weekStart, 6));
  return {
    start: `${addDays(firstCivilDate, -1)}T00:00:00.000Z` as ISODateTime,
    end: `${addDays(lastCivilDate, 2)}T00:00:00.000Z` as ISODateTime,
  };
}
