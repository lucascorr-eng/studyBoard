"use client";

import { useState, type FormEvent } from "react";
import { ConfirmDeleteDialog } from "@/components/planning/ConfirmDeleteDialog";
import type { DailyChecklistItem } from "@/domain/entities";
import type { ISODate } from "@/domain/types";
import { CheckItem } from "./CheckItem";

function PlusCircleIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
}

export function formatChecklistDate(date: ISODate | null): string {
  if (!date) return "Carregando data...";
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
}

interface DailyChecklistProps {
  date: ISODate | null;
  items: DailyChecklistItem[];
  isLoading: boolean;
  isCreating: boolean;
  loadError: string | null;
  mutationError: string | null;
  pendingIds: string[];
  onRetry: () => void;
  onClearError: () => void;
  onCreate: (text: string) => Promise<void>;
  onToggle: (id: string, completed: boolean) => Promise<void>;
  onEdit: (id: string, text: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function DailyChecklist({ date, items, isLoading, isCreating, loadError, mutationError, pendingIds, onRetry, onClearError, onCreate, onToggle, onEdit, onDelete }: DailyChecklistProps) {
  const [text, setText] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DailyChecklistItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const doneCount = items.filter((item) => item.completed).length;
  const progressPercent = items.length ? (doneCount / items.length) * 100 : 0;
  const deleting = deleteTarget ? pendingIds.includes(deleteTarget.id) : false;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) { setCreateError("Informe o texto do item."); return; }
    try { await onCreate(text); setText(""); setCreateError(null); }
    catch (error) { setCreateError(error instanceof Error ? error.message : "Não foi possível adicionar o item."); }
  };
  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleteError(null);
    try { await onDelete(deleteTarget.id); setDeleteTarget(null); }
    catch (error) { setDeleteError(error instanceof Error ? error.message : "Não foi possível excluir o item."); }
  };

  return (
    <>
      <aside className="flex w-full shrink-0 flex-col gap-3 overflow-hidden rounded-lg bg-white p-4 xl:w-[280px]">
        <div className="flex shrink-0 flex-col gap-1"><h3 className="text-lg font-semibold text-text-primary">Checklist Diário</h3><span className="text-xs font-medium text-text-muted">{formatChecklistDate(date)}</span></div>
        <div className="flex w-full shrink-0 items-center gap-2"><div className="h-1.5 w-full overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progressPercent}%` }} /></div><span className="text-xs font-semibold text-text-description">{doneCount}/{items.length}</span></div>
        {loadError ? <div className="rounded-md border border-danger/30 bg-red-50 p-2 text-xs text-danger" role="alert"><p>{loadError}</p><button type="button" onClick={onRetry} className="mt-1 font-semibold underline">Tentar novamente</button></div> : null}
        {mutationError ? <div className="flex items-start justify-between gap-2 rounded-md border border-warning/40 bg-amber-50 p-2 text-xs text-text-description" role="alert"><span>{mutationError} A alteração anterior foi restaurada.</span><button type="button" onClick={onClearError} aria-label="Fechar aviso" className="font-bold">×</button></div> : null}
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pr-1" aria-live="polite">
          {isLoading ? Array.from({ length: 5 }, (_, index) => <div key={index} className="h-8 shrink-0 animate-pulse rounded-md bg-background-task" />) : null}
          {!isLoading && !loadError && items.map((item) => <CheckItem key={item.id} item={item} pending={pendingIds.includes(item.id)} onToggle={() => void onToggle(item.id, !item.completed).catch(() => undefined)} onEdit={(nextText) => onEdit(item.id, nextText)} onDelete={() => { setDeleteError(null); setDeleteTarget(item); }} />)}
          {!isLoading && !loadError && items.length === 0 ? <div className="flex min-h-24 flex-1 items-center justify-center rounded-lg border-2 border-dashed border-border-light px-4 text-center text-xs font-medium text-text-muted">Nenhum item para este dia</div> : null}
        </div>
        <form onSubmit={(event) => void submit(event)} className="shrink-0">
          <div className="flex w-full items-center justify-between rounded-md border border-border px-3 py-2 focus-within:border-primary"><input value={text} onChange={(event) => { setText(event.target.value); if (createError) setCreateError(null); }} disabled={!date || isCreating} type="text" placeholder="Adicione uma nova atividade" aria-label="Novo item do checklist" className="min-w-0 flex-1 bg-transparent text-base font-medium text-text-primary outline-none placeholder:text-text-muted disabled:opacity-50" /><button type="submit" disabled={!date || isCreating} aria-label="Adicionar item" className="text-text-muted hover:text-primary disabled:opacity-40"><PlusCircleIcon /></button></div>
          {createError ? <p className="mt-1 text-xs text-danger" role="alert">{createError}</p> : null}
        </form>
      </aside>
      <ConfirmDeleteDialog isOpen={Boolean(deleteTarget)} label={deleteTarget?.text ?? ""} isDeleting={deleting} error={deleteError} onClose={() => { if (!deleting) setDeleteTarget(null); }} onConfirm={() => void confirmDelete()} />
    </>
  );
}
