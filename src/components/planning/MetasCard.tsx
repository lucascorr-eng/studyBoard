"use client";

import { useState, type FormEvent } from "react";
import type { MonthlyGoal } from "@/domain/entities";
import { validateGoalText } from "@/application/validation/planningValidation";
import { ItemActions } from "./ItemActions";

function CheckIcon() { return <svg className="h-[10px] w-[10px] text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>; }

export function MetasCard({ goals, isLoading, pendingIds, onCreate, onUpdate, onDelete }: { goals: MonthlyGoal[]; isLoading: boolean; pendingIds: string[]; onCreate: (text: string) => Promise<void>; onUpdate: (id: string, changes: Partial<Pick<MonthlyGoal, "text" | "completed">>) => Promise<void>; onDelete: (goal: MonthlyGoal) => void }) {
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateGoalText(text);
    if (validation) { setError(validation); return; }
    setIsCreating(true); setError(null);
    try { await onCreate(text); setText(""); } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível adicionar a meta."); } finally { setIsCreating(false); }
  };

  const saveEdit = async (goal: MonthlyGoal) => {
    const validation = validateGoalText(editingText);
    if (validation) { setError(validation); return; }
    setError(null);
    try { await onUpdate(goal.id, { text: editingText }); setEditingId(null); } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível editar a meta."); }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[10px] rounded-lg bg-white p-4">
      <div className="flex w-full items-center justify-between"><span className="text-lg font-semibold text-text-primary">Metas do Mês</span><span className="text-xs font-semibold text-text-muted">{goals.length}</span></div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {isLoading ? Array.from({ length: 4 }, (_, index) => <div key={index} className="h-5 animate-pulse rounded bg-background-task" />) : null}
        {!isLoading && goals.length === 0 ? <p className="py-4 text-center text-xs font-medium text-text-muted">Nenhuma meta neste mês.</p> : null}
        {goals.map((goal) => {
          const pending = pendingIds.includes(goal.id);
          return <div key={goal.id} className="group flex w-full items-center gap-2">
            <button type="button" aria-label={goal.completed ? "Marcar meta como pendente" : "Concluir meta"} disabled={pending} onClick={() => void onUpdate(goal.id, { completed: !goal.completed }).catch((cause) => setError(cause instanceof Error ? cause.message : "Não foi possível atualizar a meta."))} className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border-2 ${goal.completed ? "border-success" : "border-border-light bg-white"}`}>{goal.completed ? <CheckIcon /> : null}</button>
            {editingId === goal.id ? <input autoFocus value={editingText} onChange={(event) => setEditingText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void saveEdit(goal); if (event.key === "Escape") setEditingId(null); }} className="min-w-0 flex-1 rounded border border-primary px-2 py-1 text-xs outline-none" /> : <span className={`min-w-0 flex-1 truncate text-xs ${goal.completed ? "text-text-muted" : "font-medium text-text-primary"}`}>{goal.text}</span>}
            {editingId === goal.id ? <div className="flex gap-1"><button type="button" onClick={() => void saveEdit(goal)} className="text-xs font-semibold text-primary">Salvar</button><button type="button" onClick={() => setEditingId(null)} className="text-xs text-text-muted">Cancelar</button></div> : <ItemActions disabled={pending} onEdit={() => { setEditingId(goal.id); setEditingText(goal.text); setError(null); }} onDelete={() => onDelete(goal)} />}
          </div>;
        })}
      </div>
      {error ? <p className="text-xs font-medium text-danger" role="alert">{error}</p> : null}
      <form onSubmit={submit} className="flex w-full items-center gap-1.5 rounded-md border border-border bg-background-task px-[10px] py-2">
        <input value={text} onChange={(event) => { setText(event.target.value); setError(null); }} disabled={isCreating || isLoading} type="text" placeholder="Adicionar meta" aria-label="Adicionar meta" className="min-w-0 flex-1 bg-transparent text-xs font-medium text-text-primary outline-none placeholder:text-text-muted disabled:opacity-50" />
        <button type="submit" disabled={isCreating || isLoading} aria-label="Salvar meta"><svg className="h-3.5 w-3.5 shrink-0 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></button>
      </form>
    </div>
  );
}
