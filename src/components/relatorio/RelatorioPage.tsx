"use client";

import { useEffect } from "react";
import { useTemporalStore } from "@/store/useTemporalStore";
import { useReportStore } from "@/store/useReportStore";
import { StatsRow } from "./StatsRow";
import { MonthlyChartCard } from "./MonthlyChartCard";
import { InsightsCard } from "./InsightsCard";
import { usePreferencesStore } from "@/store/usePreferencesStore";

export function RelatorioPage() {
  const { selectedMonth, selectedWeekStart, selectedDate } = useTemporalStore();
  const { snapshot, status, error, load, retry } = useReportStore();
  const dailyGoalMinutes = usePreferencesStore((state) => state.preferences?.dailyFocusGoalMinutes ?? 120);

  useEffect(() => {
    if (selectedMonth && selectedWeekStart && selectedDate) void load(selectedMonth, selectedWeekStart, selectedDate, dailyGoalMinutes);
  }, [selectedMonth, selectedWeekStart, selectedDate, dailyGoalMinutes, load]);

  if (!selectedMonth || !selectedWeekStart || !selectedDate || status === "IDLE" || status === "LOADING") {
    return <main aria-busy="true" aria-label="Carregando relatório" className="flex flex-1 flex-col gap-6 p-6"><ReportSkeleton /></main>;
  }
  if (status === "ERROR") {
    return <main className="flex flex-1 items-center justify-center p-6"><div role="alert" className="rounded-lg bg-white p-8 text-center"><p className="font-semibold text-text-primary">Não foi possível carregar o relatório.</p><p className="mt-2 text-sm text-text-muted">{error}</p><button onClick={() => void retry()} className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white">Tentar novamente</button></div></main>;
  }
  if (!snapshot) return null;

  return (
    <main className="flex flex-1 flex-col gap-6 overflow-x-hidden p-4 sm:p-6">
      {status === "EMPTY" && <div role="status" className="rounded-lg border border-border-light bg-white px-4 py-3 text-sm text-text-muted">Ainda não há sessões de foco neste período. Conclua uma sessão para começar a preencher o relatório.</div>}
      <StatsRow snapshot={snapshot} />
      <div className="flex flex-1 flex-col gap-6 xl:flex-row">
        <div className="min-w-0 flex-1"><MonthlyChartCard snapshot={snapshot} /></div>
        <InsightsCard snapshot={snapshot} />
      </div>
    </main>
  );
}

function ReportSkeleton() {
  return <><div className="grid grid-cols-1 gap-6 md:grid-cols-3">{[1,2,3].map((item) => <div key={item} className="h-44 animate-pulse rounded-lg bg-white" />)}</div><div className="grid flex-1 grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]"><div className="min-h-80 animate-pulse rounded-lg bg-white"/><div className="min-h-80 animate-pulse rounded-lg bg-white"/></div></>;
}
