"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/study-board/Header";
import { Sidebar } from "@/components/study-board/Sidebar";
import { useTemporalStore } from "@/store/useTemporalStore";

const pageTitles: Record<string, string> = {
  "/": "STUDY BOARD",
  "/planejamento": "PLANEJAMENTO",
  "/relatorio": "RELATÓRIO",
};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const initialize = useTemporalStore((state) => state.initialize);

  useEffect(() => initialize(), [initialize]);

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col bg-background-page">
      <Header isMenuOpen={isSidebarOpen} onMenuToggle={() => setIsSidebarOpen((open) => !open)} title={pageTitles[pathname] ?? "STUDY BOARD"} />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      {children}
    </div>
  );
}
