import { formatMonthLabel } from "@/domain/calendarMonth";
import { formatWeekLabel } from "@/domain/calendarWeek";
import type { Comparison, ReportSnapshot } from "@/domain/reporting";

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours && minutes) return `${hours}h ${minutes}min`;
  if (hours) return `${hours}h`;
  if (minutes) return `${minutes}min`;
  return seconds > 0 ? `${seconds}s` : "0min";
}

function comparisonText(value: Comparison, label: string): string {
  if (value.kind === "NEUTRAL") return `Sem variação vs. ${label}`;
  if (value.kind === "NEW") return `Crescimento vs. ${label} (base anterior zero)`;
  const percent = value.percent ?? 0;
  return `${percent > 0 ? "+" : ""}${percent}% vs. ${label}`;
}

export function StatsRow({ snapshot }: { snapshot: ReportSnapshot }) {
  const cards = [
    { label: "Foco Mensal", value: formatDuration(snapshot.monthSeconds), period: formatMonthLabel(snapshot.month), detail: comparisonText(snapshot.monthComparison, "mês anterior") },
    { label: "Foco Semanal", value: formatDuration(snapshot.weekSeconds), period: formatWeekLabel(snapshot.weekStart), detail: comparisonText(snapshot.weekComparison, "semana anterior") },
    { label: "Foco Diário", value: formatDuration(snapshot.daySeconds), period: new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${snapshot.selectedDate}T00:00:00Z`)), detail: `${snapshot.dayGoalPercent}% da meta de ${formatDuration(snapshot.dailyGoalSeconds)}` },
  ];
  return <section aria-label="Resumo de foco" className="grid w-full grid-cols-1 gap-6 md:grid-cols-3">{cards.map((card) => <article key={card.label} className="flex min-w-0 flex-col gap-2 rounded-lg bg-white p-5"><span className="text-xs font-semibold text-text-muted">{card.label}</span><strong className="text-3xl font-bold text-text-primary sm:text-4xl">{card.value}</strong><span className="text-xs font-medium text-text-muted">{card.period}</span><span className="text-xs font-semibold text-primary">{card.detail}</span></article>)}</section>;
}
