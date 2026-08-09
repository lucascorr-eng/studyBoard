import { addDays, differenceInDays, getWeekEnd, getWeekStart } from "./calendarWeek";
import { isYearMonth, type ISODate, type YearMonth } from "./types";

export interface CalendarDay {
  date: ISODate;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
}

const MONTH_NAMES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

function assertMonth(month: YearMonth): void {
  if (!isYearMonth(month)) throw new Error(`Mês inválido: ${month}`);
}

function daysInMonth(month: YearMonth): number {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
}

export function getLastDateOfMonth(month: YearMonth): ISODate {
  assertMonth(month);
  return `${month}-${String(daysInMonth(month)).padStart(2, "0")}`;
}

export function getPreviousMonth(month: YearMonth): YearMonth {
  assertMonth(month);
  const [year, monthNumber] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, monthNumber - 2, 1));
  return date.toISOString().slice(0, 7);
}

export function getNextMonth(month: YearMonth): YearMonth {
  assertMonth(month);
  const [year, monthNumber] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, monthNumber, 1));
  return date.toISOString().slice(0, 7);
}

export function formatMonthLabel(month: YearMonth): string {
  assertMonth(month);
  const [year, monthNumber] = month.split("-").map(Number);
  return `${MONTH_NAMES[monthNumber - 1]} ${year}`;
}

export function getCalendarGrid(month: YearMonth, today: ISODate, selectedDate: ISODate): CalendarDay[][] {
  assertMonth(month);
  const firstDay = `${month}-01`;
  const lastDay = `${month}-${String(daysInMonth(month)).padStart(2, "0")}`;
  const gridStart = getWeekStart(firstDay);
  const gridEnd = getWeekEnd(lastDay);
  const totalDays = differenceInDays(gridEnd, gridStart) + 1;
  const days = Array.from({ length: totalDays }, (_, index) => {
    const date = addDays(gridStart, index);
    return {
      date,
      day: Number(date.slice(8, 10)),
      isCurrentMonth: date.slice(0, 7) === month,
      isToday: date === today,
      isSelected: date === selectedDate,
    } satisfies CalendarDay;
  });
  return Array.from({ length: totalDays / 7 }, (_, index) => days.slice(index * 7, index * 7 + 7));
}

export function getLocalTodayISO(date = new Date()): ISODate {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
