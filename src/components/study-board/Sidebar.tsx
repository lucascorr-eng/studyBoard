"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  function navLinkState(href: string) {
    const isActive = pathname === href;
    if (isActive) {
      return {
        link: "flex items-center gap-md rounded-md bg-primary/10 px-md py-sm text-sm font-semibold text-primary transition-all duration-200",
        icon: "h-5 w-5 text-primary",
      };
    }
    return {
      link: "flex items-center gap-md rounded-md px-md py-sm text-sm font-medium text-text-secondary group transition-all duration-200 hover:bg-primary/[0.04] hover:text-primary hover:scale-[1.02]",
      icon: "h-5 w-5 text-text-muted group-hover:text-primary",
    };
  }
  return (
    <div
      className={`fixed inset-0 z-50 transition-all duration-300 ${
        isOpen ? "visible" : "invisible"
      }`}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        className={`absolute inset-y-0 left-0 w-[280px] flex flex-col justify-between bg-white shadow-2xl border-r border-border/80 transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-border/60 px-lg">
          <span className="text-md font-bold tracking-tight text-text-primary">Menu</span>
          <button
            onClick={onClose}
            aria-label="Fechar menu lateral"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary hover:bg-background-task hover:text-text-primary transition-all duration-200"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-md py-md">
          <Link
            href="/"
            onClick={onClose}
            className={navLinkState("/").link}
          >
            <svg className={navLinkState("/").icon} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 14a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1v-5zM14 14a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1v-2z" />
            </svg>
            Dashboard
          </Link>

          <Link
            href="/planejamento"
            onClick={onClose}
            className={navLinkState("/planejamento").link}
          >
            <svg className={navLinkState("/planejamento").icon} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Planejamento
          </Link>

          <Link
            href="/relatorio"
            onClick={onClose}
            className={navLinkState("/relatorio").link}
          >
            <svg className={navLinkState("/relatorio").icon} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
            </svg>
            Relatório
          </Link>
        </nav>

        <div className="border-t border-border/60 bg-background-task/10 p-md space-y-1">
          <a
            href="#"
            onClick={onClose}
            className={navLinkState("#").link}
          >
            <svg className={navLinkState("#").icon} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Configurações
          </a>

          <a
            href="#"
            onClick={onClose}
            className="flex items-center gap-md rounded-md px-md py-sm text-sm font-medium text-text-secondary group transition-all duration-200 hover:bg-danger/10 hover:text-danger hover:scale-[1.02]"
          >
            <svg className="h-5 w-5 text-text-muted group-hover:text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sair
          </a>
        </div>
      </aside>
    </div>
  );
}
