import { formatMonthLabel } from "@/domain/calendarMonth";
import type { ReportSnapshot } from "@/domain/reporting";
import { formatDuration } from "./StatsRow";

export function MonthlyChartCard({ snapshot }: { snapshot: ReportSnapshot }) {
  const maximum = Math.max(snapshot.dailyGoalSeconds, ...snapshot.dailyTotals.map((day) => day.seconds));
  return <section aria-labelledby="monthly-chart-title" className="flex h-full min-h-96 flex-col rounded-lg bg-white p-5">
    <h2 id="monthly-chart-title" className="text-center text-base font-semibold text-text-primary">Visão Mensal · {formatMonthLabel(snapshot.month)}</h2>
    <p className="mt-1 text-center text-xs text-text-muted">Barras diárias; a linha pontilhada representa a meta de {formatDuration(snapshot.dailyGoalSeconds)}.</p>
    <div role="img" aria-label={`Gráfico de foco diário de ${formatMonthLabel(snapshot.month)}`} className="relative mt-6 flex min-h-64 flex-1 items-end gap-1 border-b border-border-light pt-6">
      <div aria-hidden="true" className="absolute inset-x-0 border-t border-dashed border-accent-alt" style={{ bottom: `${Math.min(100, snapshot.dailyGoalSeconds / maximum * 100)}%` }} />
      {snapshot.dailyTotals.map((day) => <div key={day.date} className="group relative flex h-full min-w-[8px] flex-1 items-end"><div className={`w-full rounded-t-sm ${day.seconds >= snapshot.dailyGoalSeconds ? "bg-accent" : "bg-primary"}`} style={{ height: `${day.seconds ? Math.max(2, day.seconds / maximum * 100) : 0}%` }} title={`${day.date}: ${formatDuration(day.seconds)}`}><span className="sr-only">Dia {Number(day.date.slice(8))}: {formatDuration(day.seconds)}</span></div></div>)}
    </div>
    <div aria-hidden="true" className="mt-2 flex justify-between text-[10px] text-text-muted"><span>1</span><span>{snapshot.dailyTotals.length}</span></div>
    <details className="mt-4 text-xs text-text-muted"><summary className="cursor-pointer font-semibold text-text-primary">Ver dados em tabela</summary><div className="mt-2 max-h-48 overflow-auto"><table className="w-full"><thead><tr><th className="py-1 text-left">Data</th><th className="py-1 text-right">Tempo de foco</th></tr></thead><tbody>{snapshot.dailyTotals.map((day) => <tr key={day.date} className="border-t border-border-light"><td className="py-1">{day.date.split("-").reverse().join("/")}</td><td className="py-1 text-right">{formatDuration(day.seconds)}</td></tr>)}</tbody></table></div></details>
  </section>;
}
