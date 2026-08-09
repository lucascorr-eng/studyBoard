"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/study-board/Header";
import { Sidebar } from "@/components/study-board/Sidebar";
import { useTemporalStore } from "@/store/useTemporalStore";
import { useFocusStore } from "@/store/useFocusStore";
import { FocusModal } from "@/components/focus/FocusModal";
import { usePreferencesStore } from "@/store/usePreferencesStore";

const pageTitles: Record<string, string> = {
  "/": "STUDY BOARD",
  "/planejamento": "PLANEJAMENTO",
  "/relatorio": "RELATÓRIO",
  "/configuracoes": "CONFIGURAÇÕES",
};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFocusOpen, setIsFocusOpen] = useState(false);
  const timerButtonRef = useRef<HTMLButtonElement>(null);
  const initialize = useTemporalStore((state) => state.initialize);
  const initializeFocus = useFocusStore((state) => state.initialize);
  const focusStatus = useFocusStore((state) => state.status);
  const initializePreferences = usePreferencesStore((state) => state.initialize);
  const theme = usePreferencesStore((state) => state.preferences?.theme ?? "SYSTEM");

  useEffect(() => initialize(), [initialize]);
  useEffect(() => { void initializeFocus(); }, [initializeFocus]);
  useEffect(() => { void initializePreferences(); }, [initializePreferences]);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => { document.documentElement.dataset.theme = theme === "SYSTEM" ? (media.matches ? "dark" : "light") : theme.toLowerCase(); };
    apply(); media.addEventListener("change", apply); return () => media.removeEventListener("change", apply);
  }, [theme]);

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col bg-background-page">
      <Header isMenuOpen={isSidebarOpen} onMenuToggle={() => setIsSidebarOpen((open) => !open)} title={pageTitles[pathname] ?? "STUDY BOARD"} onTimerOpen={() => setIsFocusOpen(true)} timerButtonRef={timerButtonRef} timerActive={focusStatus !== "IDLE"} />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      {children}
      <FocusModal open={isFocusOpen} onClose={() => setIsFocusOpen(false)} triggerRef={timerButtonRef} />
    </div>
  );
}
