import { StatsRow } from "./StatsRow";
import { MonthlyChartCard } from "./MonthlyChartCard";
import { InsightsCard } from "./InsightsCard";

export function RelatorioPage() {
  return (
    <>
      <main className="flex flex-1 flex-col gap-6 p-6">
        <StatsRow />

        <div className="flex flex-1 gap-6">
          <div className="flex flex-1 flex-col">
            <MonthlyChartCard />
          </div>
          <InsightsCard />
        </div>
      </main>
    </>
  );
}
