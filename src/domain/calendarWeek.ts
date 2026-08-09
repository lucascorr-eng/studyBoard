import { isISODate, isYearMonth, type ISODate, type YearMonth } from "./types";

const DAY_MS = 86_400_000;
const MONTHS_PT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function toUtcDate(date: ISODate): Date {
  if (!isISODate(date)) throw new Error(`Data civil inválida: ${date}`);
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function fromUtcDate(date: Date): ISODate {
  return date.toISOString().slice(0, 10);
}

export function differenceInDays(later: ISODate, earlier: ISODate): number {
  return Math.round((toUtcDate(later).getTime() - toUtcDate(earlier).getTime()) / DAY_MS);
}

export function addDays(date: ISODate, amount: number): ISODate {
  return fromUtcDate(new Date(toUtcDate(date).getTime() + amount * DAY_MS));
}

export function getWeekStart(date: ISODate): ISODate {
  const utc = toUtcDate(date);
  return addDays(date, -utc.getUTCDay());
}

export function getWeekEnd(date: ISODate): ISODate {
  return addDays(getWeekStart(date), 6);
}

export function getPreviousWeekStart(weekStartDate: ISODate): ISODate {
  return addDays(getWeekStart(weekStartDate), -7);
}

export function getNextWeekStart(weekStartDate: ISODate): ISODate {
  return addDays(getWeekStart(weekStartDate), 7);
}

export function getWeekOwnerMonth(date: ISODate): YearMonth {
  return addDays(getWeekStart(date), 3).slice(0, 7);
}

export function listWeeksForMonth(month: YearMonth): ISODate[] {
  if (!isYearMonth(month)) throw new Error(`Mês inválido: ${month}`);
  const firstDay = `${month}-01`;
  let week = getWeekStart(firstDay);
  while (getWeekOwnerMonth(week) < month) week = getNextWeekStart(week);
  const weeks: ISODate[] = [];
  while (getWeekOwnerMonth(week) === month) {
    weeks.push(week);
    week = getNextWeekStart(week);
  }
  return weeks;
}

export function getWeekNumber(date: ISODate): number {
  const weekStart = getWeekStart(date);
  const weeks = listWeeksForMonth(getWeekOwnerMonth(weekStart));
  const index = weeks.indexOf(weekStart);
  if (index < 0) throw new Error(`Semana não encontrada: ${weekStart}`);
  return index + 1;
}

function formatDayMonth(date: ISODate): string {
  const utc = toUtcDate(date);
  return `${String(utc.getUTCDate()).padStart(2, "0")} ${MONTHS_PT[utc.getUTCMonth()]}`;
}

export function formatWeekLabel(date: ISODate): string {
  const start = getWeekStart(date);
  return `Semana ${getWeekNumber(start)} · ${formatDayMonth(start)} – ${formatDayMonth(getWeekEnd(start))}`;
}

export function getFirstDateInWeekForMonth(weekStartDate: ISODate, month: YearMonth): ISODate {
  const start = getWeekStart(weekStartDate);
  for (let offset = 0; offset < 7; offset += 1) {
    const candidate = addDays(start, offset);
    if (candidate.slice(0, 7) === month) return candidate;
  }
  throw new Error(`A semana ${start} não contém dias de ${month}`);
}
