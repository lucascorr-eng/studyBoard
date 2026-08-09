import { create, type StateCreator } from "zustand";
import { createStore } from "zustand/vanilla";
import { getNextMonth, getPreviousMonth, getLocalTodayISO } from "@/domain/calendarMonth";
import { addDays, differenceInDays, getFirstDateInWeekForMonth, getNextWeekStart, getPreviousWeekStart, getWeekOwnerMonth, getWeekStart, listWeeksForMonth } from "@/domain/calendarWeek";
import type { ISODate, YearMonth } from "@/domain/types";

export interface TemporalState {
  selectedMonth: YearMonth | null;
  selectedWeekStart: ISODate | null;
  selectedDate: ISODate | null;
  today: ISODate | null;
  isInitialized: boolean;
}

export interface TemporalActions {
  initialize: (today?: ISODate) => void;
  selectMonth: (month: YearMonth) => void;
  previousMonth: () => void;
  nextMonth: () => void;
  selectWeek: (date: ISODate) => void;
  previousWeek: () => void;
  nextWeek: () => void;
  selectDate: (date: ISODate) => void;
  resetToToday: (today?: ISODate) => void;
}

export type TemporalStore = TemporalState & TemporalActions;

export const initialTemporalState: TemporalState = { selectedMonth: null, selectedWeekStart: null, selectedDate: null, today: null, isInitialized: false };

const synchronizedFromDate = (date: ISODate): Pick<TemporalState, "selectedMonth" | "selectedWeekStart" | "selectedDate"> => {
  const selectedWeekStart = getWeekStart(date);
  return { selectedDate: date, selectedWeekStart, selectedMonth: getWeekOwnerMonth(selectedWeekStart) };
};

const temporalStateCreator: StateCreator<TemporalStore> = (set, get) => ({
  ...initialTemporalState,
  initialize: (providedToday) => {
    if (get().isInitialized) return;
    const today = providedToday ?? getLocalTodayISO();
    set({ ...synchronizedFromDate(today), today, isInitialized: true });
  },
  selectMonth: (month) => {
    const selectedWeekStart = listWeeksForMonth(month)[0];
    set({ selectedMonth: month, selectedWeekStart, selectedDate: getFirstDateInWeekForMonth(selectedWeekStart, month), isInitialized: true });
  },
  previousMonth: () => { const month = get().selectedMonth; if (month) get().selectMonth(getPreviousMonth(month)); },
  nextMonth: () => { const month = get().selectedMonth; if (month) get().selectMonth(getNextMonth(month)); },
  selectWeek: (date) => {
    const selectedWeekStart = getWeekStart(date);
    const selectedMonth = getWeekOwnerMonth(selectedWeekStart);
    const currentDate = get().selectedDate;
    const currentWeek = get().selectedWeekStart;
    const offset = currentDate && currentWeek ? differenceInDays(currentDate, currentWeek) : null;
    const selectedDate = offset !== null && offset >= 0 && offset <= 6 ? addDays(selectedWeekStart, offset) : getFirstDateInWeekForMonth(selectedWeekStart, selectedMonth);
    set({ selectedMonth, selectedWeekStart, selectedDate, isInitialized: true });
  },
  previousWeek: () => { const week = get().selectedWeekStart; if (week) get().selectWeek(getPreviousWeekStart(week)); },
  nextWeek: () => { const week = get().selectedWeekStart; if (week) get().selectWeek(getNextWeekStart(week)); },
  selectDate: (date) => set({ ...synchronizedFromDate(date), isInitialized: true }),
  resetToToday: (providedToday) => {
    const today = providedToday ?? getLocalTodayISO();
    set({ ...synchronizedFromDate(today), today, isInitialized: true });
  },
});

export const createTemporalStore = () => createStore<TemporalStore>(temporalStateCreator);
export const useTemporalStore = create<TemporalStore>(temporalStateCreator);
