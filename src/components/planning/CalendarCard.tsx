"use client";

import { formatMonthLabel, getCalendarGrid } from "@/domain/calendarMonth";
import { useTemporalStore } from "@/store/useTemporalStore";
import type { ImportantDate, Priority } from "@/domain/entities";

const dayHeaders = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const priorityOrder: Priority[] = ["HIGH", "MEDIUM", "LOW"];
const priorityDots: Record<Priority, string> = { HIGH: "bg-danger", MEDIUM: "bg-warning", LOW: "bg-primary" };

function PlusCircleIcon() {
  return <svg className="h-[15px] w-[15px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
}

export function CalendarCard({ onAddDate, importantDates }: { onAddDate: () => void; importantDates: ImportantDate[] }) {
  const month = useTemporalStore((state) => state.selectedMonth);
  const selectedDate = useTemporalStore((state) => state.selectedDate);
  const today = useTemporalStore((state) => state.today);
  const previousMonth = useTemporalStore((state) => state.previousMonth);
  const nextMonth = useTemporalStore((state) => state.nextMonth);
  const selectDate = useTemporalStore((state) => state.selectDate);
  const weeks = month && selectedDate && today ? getCalendarGrid(month, today, selectedDate) : null;
  const dotsByDate = importantDates.reduce<Record<string, string[]>>((result, item) => {
    const priorities = importantDates.filter((date) => date.date === item.date).map((date) => date.priority);
    result[item.date] = priorityOrder.filter((priority) => priorities.includes(priority)).map((priority) => priorityDots[priority]);
    return result;
  }, {});

  return (
    <div className="flex w-full flex-col gap-3 rounded-lg bg-white p-4 sm:p-5 xl:w-[880px]">
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3.5">
          <button type="button" onClick={previousMonth} disabled={!weeks} aria-label="Mês anterior" className="text-xl font-bold text-text-muted disabled:opacity-30">&lt;</button>
          <span className="min-w-[132px] text-center text-lg font-bold text-text-primary sm:min-w-[150px] sm:text-xl">{month ? formatMonthLabel(month) : "Carregando..."}</span>
          <button type="button" onClick={nextMonth} disabled={!weeks} aria-label="Próximo mês" className="text-xl font-bold text-text-primary disabled:opacity-30">&gt;</button>
        </div>
        <button onClick={onAddDate} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary/90 sm:px-3.5 sm:text-base"><PlusCircleIcon />Adicionar Data</button>
      </div>

      <div className="flex w-full gap-1">{dayHeaders.map((header) => <div key={header} className="flex h-6 flex-1 items-center justify-center"><span className="text-sm font-semibold text-text-muted">{header}</span></div>)}</div>

      <div className="flex flex-1 flex-col gap-1">
        {weeks ? weeks.map((week) => (
          <div key={week[0].date} className="flex min-h-0 w-full flex-1 gap-1">
            {week.map((day) => {
              const dots = dotsByDate[day.date];
              return (
                <button key={day.date} type="button" onClick={() => selectDate(day.date)} aria-label={`Selecionar ${day.date}`} aria-pressed={day.isSelected} className={`flex min-h-0 flex-1 flex-col items-center justify-center gap-1 rounded-md transition-shadow ${day.isToday ? "bg-primary" : ""} ${day.isSelected ? "ring-2 ring-primary ring-offset-1" : ""}`}>
                  <span className={`text-md font-medium ${day.isToday ? "font-semibold text-white" : day.isCurrentMonth ? "text-text-secondary" : "text-border-light"}`}>{day.day}</span>
                  {dots ? <div className="flex h-1.5 items-center justify-center gap-1">{dots.map((dot, index) => <span key={index} className={`h-[5px] w-[5px] rounded-full ${dot}`} />)}</div> : <div className="h-1.5" />}
                </button>
              );
            })}
          </div>
        )) : Array.from({ length: 5 }, (_, row) => <div key={row} className="flex flex-1 gap-1">{Array.from({ length: 7 }, (_, column) => <div key={column} className="flex-1 animate-pulse rounded-md bg-background-task" />)}</div>)}
      </div>
    </div>
  );
}
