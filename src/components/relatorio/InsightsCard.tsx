import type { ReportSnapshot } from "@/domain/reporting";
import { formatDuration } from "./StatsRow";

export function InsightsCard({ snapshot }: { snapshot: ReportSnapshot }) {
  const studiedDays = snapshot.dailyTotals.filter((day) => day.seconds > 0).length;
  const average = studiedDays ? Math.round(snapshot.monthSeconds / studiedDays) : 0;
  const bestDate = snapshot.bestDay ? new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "short", timeZone: "UTC" }).format(new Date(`${snapshot.bestDay.date}T00:00:00Z`)) : "Nenhum registro";
  const insights = [
    ["Melhor Dia", bestDate, snapshot.bestDay ? formatDuration(snapshot.bestDay.seconds) : "0min"],
    ["Média por dia estudado", formatDuration(average), `${studiedDays} ${studiedDays === 1 ? "dia com foco" : "dias com foco"}`],
    ["Total no Mês", formatDuration(snapshot.monthSeconds), snapshot.month],
    ["Maior Streak", `${snapshot.longestStreak} ${snapshot.longestStreak === 1 ? "dia" : "dias"}`, "Meta atingida em sequência"],
    ["Meta de Foco", `${snapshot.goalDays}/${snapshot.dailyTotals.length} dias`, `Meta diária: ${formatDuration(snapshot.dailyGoalSeconds)}`],
  ];
  return <aside aria-labelledby="insights-title" className="flex w-full flex-col gap-4 rounded-lg bg-white p-5 xl:w-[320px] xl:flex-none"><h2 id="insights-title" className="text-base font-semibold text-text-primary">Insights</h2>{insights.map(([label, value, detail], index) => <div key={label}><div className="flex flex-col gap-0.5"><span className="text-xs font-medium text-text-muted">{label}</span><strong className="text-xs font-semibold capitalize text-text-primary">{value}</strong><span className="text-xs font-medium text-accent-alt">{detail}</span></div>{index < insights.length - 1 && <div className="mt-4 h-px w-full bg-border-light" />}</div>)}</aside>;
}
