"use client";

import { useEffect, useRef, useState } from "react";
import type { SyncConflict } from "@/infrastructure/sync/OfflineCoordinator";
import { OfflineCoordinator } from "@/infrastructure/sync/OfflineCoordinator";
import { getOfflineCoordinator } from "@/services/applicationServices";

const entityLabels: Record<SyncConflict["entityType"], string> = {
  "monthly-goals": "Meta mensal",
  "important-dates": "Data importante",
  tasks: "Tarefa",
  "daily-checklist": "Item do checklist",
  "focus-sessions": "Sessão de foco",
  "user-preferences": "Preferências",
};
const actionLabels = { create: "Criação", update: "Edição", delete: "Exclusão" };
const fieldLabels: Record<string, string> = {
  title: "Título", text: "Texto", description: "Descrição", month: "Mês", date: "Data", dueDate: "Prazo",
  weekStartDate: "Início da semana", status: "Status", priority: "Prioridade", completed: "Concluído",
  displayName: "Nome", theme: "Tema", dailyFocusGoalMinutes: "Meta diária (minutos)", pomodoroWorkMinutes: "Foco (minutos)",
  pomodoroShortBreakMinutes: "Pausa curta", pomodoroLongBreakMinutes: "Pausa longa", pomodoroLongBreakEvery: "Ciclos até pausa longa",
  timeZone: "Fuso horário", mode: "Modo", startedAt: "Início", endedAt: "Fim", durationSeconds: "Duração (segundos)",
};
const hiddenFields = new Set(["id", "userId", "user_id", "createdAt", "created_at", "updatedAt", "updated_at"]);

function readable(value: unknown): string {
  if (value === true) return "Sim";
  if (value === false) return "Não";
  if (value === null || value === undefined || value === "") return "Não informado";
  return String(value);
}

function VersionCard({ title, value, deleted = false }: { title: string; value: unknown; deleted?: boolean }) {
  const fields = value && typeof value === "object" ? Object.entries(value as Record<string, unknown>).filter(([key]) => !hiddenFields.has(key)) : [];
  return <section className="min-w-0 rounded-lg border border-border bg-background-task p-3" aria-label={title}>
    <h4 className="text-xs font-bold uppercase tracking-wide text-text-muted">{title}</h4>
    {deleted ? <p className="mt-2 text-sm font-semibold text-danger">O registro não existe mais no servidor.</p> : fields.length ? <dl className="mt-2 grid gap-2 text-sm">{fields.map(([key, fieldValue]) => <div key={key}><dt className="font-semibold text-text-secondary">{fieldLabels[key] ?? key}</dt><dd className="break-words text-text-primary">{readable(fieldValue)}</dd></div>)}</dl> : <p className="mt-2 text-sm text-text-description">{readable(value)}</p>}
  </section>;
}

export function ConflictResolutionCenter({ coordinator: provided }: { coordinator?: OfflineCoordinator }) {
  const [coordinator, setCoordinator] = useState<OfflineCoordinator | null>(provided ?? null);
  const [conflicts, setConflicts] = useState<SyncConflict[]>([]);
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let unsubscribe: () => void = () => undefined;
    let generation = 0;
    const bind = () => {
      generation += 1;
      const currentGeneration = generation;
      unsubscribe();
      setOpen(false); setBusyId(null); setError(null); setMessage(null);
      let active: OfflineCoordinator;
      try { active = provided ?? getOfflineCoordinator(); } catch { setCoordinator(null); setConflicts([]); return; }
      setCoordinator(active);
      const load = async () => { const values = await active.conflicts(); if (currentGeneration === generation) setConflicts(values); };
      unsubscribe = active.subscribe(() => { void load(); });
      void load();
    };
    bind();
    if (!provided) window.addEventListener("study-board:services-ready", bind);
    return () => { generation += 1; unsubscribe(); if (!provided) window.removeEventListener("study-board:services-ready", bind); };
  }, [provided]);

  useEffect(() => { if (open) dialogRef.current?.focus(); else triggerRef.current?.focus(); }, [open]);

  const resolve = async (conflict: SyncConflict, decision: "remote" | "local" | "recreate") => {
    if (!coordinator || busyId) return;
    if (decision === "remote" && !window.confirm(conflict.status === "REMOTE_DELETED" ? "Descartar definitivamente a alteração local pendente?" : "Manter a versão remota e descartar sua alteração local?")) return;
    setBusyId(conflict.operationId); setError(null); setMessage(null);
    try {
      if (decision === "remote") await coordinator.keepRemote(conflict.operationId);
      else if (decision === "local") await coordinator.applyLocal(conflict.operationId);
      else await coordinator.recreate(conflict.operationId);
      setMessage(decision === "remote" ? "Alteração local descartada. O estado remoto foi mantido." : decision === "recreate" ? "Recriação registrada com um novo identificador." : "Sua decisão foi registrada em uma nova operação segura.");
    } catch { setError("Não foi possível registrar a decisão. Tente novamente."); }
    finally { setBusyId(null); }
  };

  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && !busyId) setOpen(false);
    if (event.key !== "Tab") return;
    const nodes = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])');
    if (!nodes?.length) return;
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  if (!conflicts.length && !open) return null;
  return <>
    {conflicts.length > 0 && <button ref={triggerRef} type="button" onClick={() => { setOpen(true); setError(null); setMessage(null); }} className="fixed bottom-4 right-4 z-40 rounded-full bg-danger px-4 py-3 text-sm font-bold text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" aria-label={`Resolver ${conflicts.length} ${conflicts.length === 1 ? "conflito pendente" : "conflitos pendentes"}`}>
      {conflicts.length} {conflicts.length === 1 ? "conflito pendente" : "conflitos pendentes"}
    </button>}
    {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-3 sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget && !busyId) setOpen(false); }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="conflicts-title" tabIndex={-1} onKeyDown={trapFocus} className="max-h-[calc(100vh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-5xl min-w-0 overflow-x-hidden overflow-y-auto rounded-xl bg-white p-4 shadow-2xl outline-none sm:p-6">
        <div className="flex min-w-0 items-start justify-between gap-4"><div className="min-w-0"><h2 id="conflicts-title" className="text-xl font-bold text-text-primary">Resolver conflitos de sincronização</h2><p className="mt-1 text-sm text-text-description">Compare as versões. Nenhuma alteração será aplicada sem sua decisão.</p></div><button type="button" onClick={() => setOpen(false)} disabled={Boolean(busyId)} aria-label="Fechar conflitos" className="shrink-0 rounded p-2 text-xl disabled:opacity-50">×</button></div>
        <div aria-live="polite" className="mt-3 min-h-5 text-sm font-semibold text-emerald-700">{message}</div>
        {busyId && <p role="status" className="mt-1 text-sm font-semibold text-text-secondary">Registrando decisão…</p>}
        {error && <div role="alert" className="mt-2 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</div>}
        {!conflicts.length ? <div className="mt-5 rounded-lg bg-emerald-50 p-5 text-emerald-800"><p className="font-bold">Todos os conflitos foram resolvidos.</p><button type="button" onClick={() => setOpen(false)} className="mt-3 rounded-lg bg-primary px-4 py-2 font-semibold text-white">Concluir</button></div> : <div className="mt-5 space-y-5">{conflicts.map((conflict, index) => {
          const busy = busyId === conflict.operationId;
          const canRecreate = conflict.status === "REMOTE_DELETED" && conflict.action !== "delete" && conflict.entityType !== "user-preferences" && Boolean(conflict.local);
          return <article key={conflict.operationId} className="rounded-xl border border-border p-4" aria-labelledby={`conflict-${conflict.operationId}`}>
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 id={`conflict-${conflict.operationId}`} className="font-bold text-text-primary">{index + 1}. {entityLabels[conflict.entityType]}</h3><span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">{actionLabels[conflict.action]}</span></div>
            <p className="mt-1 text-xs text-text-muted">Registro {conflict.entityId}</p>
            <div className="mt-4 grid gap-3 lg:grid-cols-3"><VersionCard title="Versão-base" value={conflict.base} /><VersionCard title={conflict.action === "delete" ? "Alteração local: excluir" : "Alteração local pendente"} value={conflict.local} /><VersionCard title="Versão remota atual" value={conflict.remote} deleted={conflict.status === "REMOTE_DELETED"} /></div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" disabled={Boolean(busyId)} onClick={() => void resolve(conflict, "remote")} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold disabled:opacity-50">{conflict.status === "REMOTE_DELETED" ? "Descartar alteração local" : "Manter versão remota"}</button>
              {conflict.status === "CONFLICT" && <button type="button" disabled={Boolean(busyId)} onClick={() => void resolve(conflict, "local")} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{conflict.action === "delete" ? "Confirmar minha exclusão" : "Aplicar minha versão"}</button>}
              {canRecreate && <button type="button" disabled={Boolean(busyId)} onClick={() => void resolve(conflict, "recreate")} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Recriar como novo</button>}
              {busy && <span className="sr-only">Resolução deste conflito em andamento</span>}
            </div>
          </article>;
        })}</div>}
      </div>
    </div>}
  </>;
}
