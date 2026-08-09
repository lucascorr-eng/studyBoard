import type { ImportantDate, Priority } from "@/domain/entities";

const priorityColor: Record<Priority, string> = { HIGH: "bg-danger", MEDIUM: "bg-warning", LOW: "bg-primary" };
function CalendarIcon() { return <svg className="h-3.5 w-3.5 text-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5V21z" /></svg>; }

export function ImportantDates({ dates, isLoading }: { dates: ImportantDate[]; isLoading: boolean }) {
  return <div className="flex w-[200px] shrink-0 flex-col gap-1.5 overflow-y-auto pb-2"><div className="flex items-center gap-1.5"><CalendarIcon /><span className="text-sm font-semibold text-text-primary">Datas Importantes</span></div>{isLoading ? <div className="h-16 animate-pulse rounded bg-background-task" /> : null}{!isLoading && dates.length === 0 ? <p className="py-3 text-center text-xs text-text-muted">Nenhuma data importante.</p> : null}{!isLoading && dates.map((item) => <div key={item.id} className="flex items-center gap-1.5"><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${priorityColor[item.priority]}`} /><span className="min-w-0 flex-1 truncate text-xs font-medium text-text-secondary">{item.title}</span><span className="text-xs font-semibold text-text-primary">{item.date.slice(8, 10)}/{item.date.slice(5, 7)}</span></div>)}</div>;
}
