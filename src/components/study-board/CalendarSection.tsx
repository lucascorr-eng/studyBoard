"use client";

import { formatMonthLabel, getCalendarGrid } from "@/domain/calendarMonth";
import { useTemporalStore } from "@/store/useTemporalStore";

const dayHeaders = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function CalendarSection() {
  const month = useTemporalStore((state) => state.selectedMonth);
  const selectedDate = useTemporalStore((state) => state.selectedDate);
  const today = useTemporalStore((state) => state.today);
  const previousMonth = useTemporalStore((state) => state.previousMonth);
  const nextMonth = useTemporalStore((state) => state.nextMonth);
  const selectDate = useTemporalStore((state) => state.selectDate);
  const weeks = month && selectedDate && today ? getCalendarGrid(month, today, selectedDate) : null;

  return (
    <div className="flex w-full flex-col gap-2 rounded-lg bg-white p-3 xl:w-[280px]">
      <div className="flex w-full items-center justify-between">
        <span className="text-md font-semibold text-text-primary">{month ? formatMonthLabel(month) : "Carregando..."}</span>
        <div className="flex items-center gap-2">
          <button type="button" onClick={previousMonth} disabled={!weeks} aria-label="Mês anterior" className="text-md font-semibold text-text-muted disabled:opacity-30">&lt;</button>
          <button type="button" onClick={nextMonth} disabled={!weeks} aria-label="Próximo mês" className="text-md font-semibold text-text-primary disabled:opacity-30">&gt;</button>
        </div>
      </div>
      <div className="flex w-full gap-1">{dayHeaders.map((header) => <div key={header} className="flex h-6 flex-1 items-center justify-center"><span className="text-xs font-semibold text-text-muted">{header}</span></div>)}</div>
      <div className="flex min-h-0 flex-1 flex-col gap-1">
        {weeks ? weeks.map((week) => (
          <div key={week[0].date} className="flex min-h-0 w-full flex-1 gap-1">
            {week.map((day) => <button key={day.date} type="button" onClick={() => selectDate(day.date)} aria-label={`Selecionar ${day.date}`} aria-pressed={day.isSelected} className={`flex min-h-0 flex-1 items-center justify-center rounded-sm ${day.isToday ? "bg-primary" : ""} ${day.isSelected ? "ring-2 ring-primary ring-offset-1" : ""}`}><span className={`text-sm font-medium ${day.isToday ? "font-semibold text-white" : day.isCurrentMonth ? "text-text-secondary" : "text-border-light"}`}>{day.day}</span></button>)}
          </div>
        )) : Array.from({ length: 5 }, (_, row) => <div key={row} className="flex flex-1 gap-1">{Array.from({ length: 7 }, (_, column) => <div key={column} className="flex-1 animate-pulse rounded-sm bg-background-task" />)}</div>)}
      </div>
    </div>
  );
}
