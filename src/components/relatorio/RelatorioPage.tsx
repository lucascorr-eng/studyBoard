"use client";

import { useState } from "react";
import { Header } from "@/components/study-board/Header";
import { Sidebar } from "@/components/study-board/Sidebar";
import { StatsRow } from "./StatsRow";
import { MonthlyChartCard } from "./MonthlyChartCard";
import { InsightsCard } from "./InsightsCard";

export function RelatorioPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col bg-background-page">
      <Header
        isMenuOpen={isSidebarOpen}
        onMenuToggle={() => setIsSidebarOpen((prev) => !prev)}
        title="RELATÓRIO"
      />

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex flex-1 flex-col gap-6 p-6">
        <StatsRow />

        <div className="flex flex-1 gap-6">
          <div className="flex flex-1 flex-col">
            <MonthlyChartCard />
          </div>
          <InsightsCard />
        </div>
      </main>
    </div>
  );
}
