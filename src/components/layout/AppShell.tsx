"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/study-board/Header";
import { Sidebar } from "@/components/study-board/Sidebar";
import { FocusModal } from "@/components/focus/FocusModal";
import { useTemporalStore } from "@/store/useTemporalStore";
import { useFocusStore } from "@/store/useFocusStore";
import { usePreferencesStore } from "@/store/usePreferencesStore";
import { getConfiguredIdentityId } from "@/services/applicationServices";
import { OfflineSyncBoundary } from "@/components/auth/OfflineSyncBoundary";
import { ConflictResolutionCenter } from "@/components/sync/ConflictResolutionCenter";

const pageTitles: Record<string, string> = {
  "/": "STUDY BOARD",
  "/planejamento": "PLANEJAMENTO",
  "/relatorio": "RELATÓRIO",
  "/configuracoes": "CONFIGURAÇÕES",
};
const publicRoutes = ["/entrar", "/cadastro", "/verificar-email", "/recuperar-senha", "/redefinir-senha", "/erro-autenticacao"];
const workspaceRoutes = ["/", "/planejamento", "/relatorio", "/configuracoes"];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isWorkspaceRoute = workspaceRoutes.includes(pathname);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFocusOpen, setIsFocusOpen] = useState(false);
  const timerButtonRef = useRef<HTMLButtonElement>(null);
  const initializeTemporal = useTemporalStore((state) => state.initialize);
  const initializeFocus = useFocusStore((state) => state.initialize);
  const focusStatus = useFocusStore((state) => state.status);
  const initializePreferences = usePreferencesStore((state) => state.initialize);
  const theme = usePreferencesStore((state) => state.preferences?.theme ?? "SYSTEM");

  useEffect(() => {
    if (!isWorkspaceRoute) return;
    const initialize = () => {
      if (!getConfiguredIdentityId()) return;
      initializeTemporal();
      void initializePreferences();
      void initializeFocus();
    };
    initialize();
    window.addEventListener("study-board:services-ready", initialize);
    return () => window.removeEventListener("study-board:services-ready", initialize);
  }, [initializeFocus, initializePreferences, initializeTemporal, isWorkspaceRoute]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => { document.documentElement.dataset.theme = theme === "SYSTEM" ? (media.matches ? "dark" : "light") : theme.toLowerCase(); };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  if (publicRoutes.includes(pathname) || !isWorkspaceRoute) return children;

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col bg-background-page">
      <Header isMenuOpen={isSidebarOpen} onMenuToggle={() => setIsSidebarOpen((open) => !open)} title={pageTitles[pathname] ?? "STUDY BOARD"} onTimerOpen={() => setIsFocusOpen(true)} timerButtonRef={timerButtonRef} timerActive={focusStatus !== "IDLE"} />
      <OfflineSyncBoundary />
      <ConflictResolutionCenter />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      {children}
      <FocusModal open={isFocusOpen} onClose={() => setIsFocusOpen(false)} triggerRef={timerButtonRef} />
    </div>
  );
}
