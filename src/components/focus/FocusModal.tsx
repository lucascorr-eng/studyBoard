"use client";
import { useEffect, useRef, useState } from "react";
import { formatTimer } from "@/domain/focusTimer";
import { useFocusStore } from "@/store/useFocusStore";

const phaseLabel = { FOCUS: "Foco", SHORT_BREAK: "Pausa curta", LONG_BREAK: "Pausa longa" };
export function FocusModal({ open, onClose, triggerRef }: { open: boolean; onClose(): void; triggerRef: React.RefObject<HTMLButtonElement | null> }) {
  const dialog = useRef<HTMLDivElement>(null); const [tick, setTick] = useState(0);
  const store = useFocusStore();
  const checkPomodoro = store.checkPomodoro;
  useEffect(() => { if (!open) return; dialog.current?.focus(); const timer = window.setInterval(() => { setTick(v => v + 1); void checkPomodoro(); }, 1000); return () => window.clearInterval(timer); }, [open, checkPomodoro]);
  useEffect(() => { if (!open) triggerRef.current?.focus(); }, [open, triggerRef]);
  if (!open) return null;
  const busy = store.status === "COMPLETING"; const active = store.status !== "IDLE";
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="focus-title" tabIndex={-1} onKeyDown={(e) => { if (e.key === "Escape") onClose(); if (e.key === "Tab") { const nodes = dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled])'); if (!nodes?.length) return; const first = nodes[0], last = nodes[nodes.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } } }} className="max-h-[calc(100vh-2rem)] w-[min(100%,448px)] flex-none overflow-y-auto rounded-xl bg-white p-6 shadow-2xl outline-none">
      <div className="flex items-center justify-between"><h2 id="focus-title" className="text-xl font-bold">Sessão de foco</h2><button onClick={onClose} aria-label="Fechar temporizador" className="rounded p-2 text-xl focus-visible:outline-2 focus-visible:outline-primary">×</button></div>
      <div className="mt-5 grid grid-cols-2 rounded-lg bg-slate-100 p-1" aria-label="Modo do temporizador">
        <button disabled={active} onClick={() => store.setMode("POMODORO")} className={`rounded-md px-3 py-2 font-semibold ${store.mode === "POMODORO" ? "bg-white shadow" : ""}`}>Pomodoro</button>
        <button disabled={active} onClick={() => store.setMode("STOPWATCH")} className={`rounded-md px-3 py-2 font-semibold ${store.mode === "STOPWATCH" ? "bg-white shadow" : ""}`}>Cronômetro</button>
      </div>
      <div className="py-8 text-center"><p className="font-medium text-text-secondary">{store.mode === "POMODORO" ? `${phaseLabel[store.phase]} · ciclo ${store.cycle}` : "Tempo estudado"}</p><p key={tick} className="mt-2 text-6xl font-bold tabular-nums tracking-tight" aria-label={`Tempo ${formatTimer(store.seconds())}`}>{formatTimer(store.seconds())}</p><p className="mt-3 text-sm text-text-description" aria-live="polite">{store.status === "IDLE" ? "Pronto para começar" : store.status === "RUNNING" ? "Em andamento" : store.status === "PAUSED" ? "Pausado" : store.status === "ERROR" ? "Falha ao salvar" : "Salvando sessão"}</p></div>
      {store.error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{store.error}</div>}
      <div className="flex flex-wrap justify-center gap-2">
        {store.status === "IDLE" && <button onClick={() => void store.start()} className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-white">Iniciar</button>}
        {store.status === "RUNNING" && <button onClick={() => void store.pause()} className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-white">Pausar</button>}
        {store.status === "PAUSED" && <button onClick={() => void store.resume()} className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-white">Retomar</button>}
        {(store.status === "RUNNING" || store.status === "PAUSED") && store.phase === "FOCUS" && <button onClick={() => void store.finish()} className="rounded-lg border border-border px-5 py-2.5 font-semibold">Concluir</button>}
        {store.status === "ERROR" && <button onClick={() => void store.retry()} className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-white">Tentar novamente</button>}
        {active && !busy && <button onClick={() => void store.cancel()} className="rounded-lg px-5 py-2.5 font-semibold text-danger">Cancelar</button>}
      </div>
    </div>
  </div>;
}
