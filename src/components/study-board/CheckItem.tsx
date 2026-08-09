"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import type { DailyChecklistItem } from "@/domain/entities";

interface CheckItemProps {
  item: DailyChecklistItem;
  pending: boolean;
  onToggle: () => void;
  onEdit: (text: string) => Promise<void>;
  onDelete: () => void;
}

function CheckIcon() {
  return <svg className="h-3 w-3 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>;
}

function EditIcon() {
  return <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 17l-4 1 1-4L16.5 3.5a2.121 2.121 0 013 3L9 17z" /></svg>;
}

function DeleteIcon() {
  return <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12m-9 0V5h6v2m-8 0 1 13h8l1-13M10 11v5m4-5v5" /></svg>;
}

export function CheckItem({ item, pending, onToggle, onEdit, onDelete }: CheckItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(item.text);
  const [error, setError] = useState<string | null>(null);

  const cancel = () => { setText(item.text); setError(null); setIsEditing(false); };
  const save = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!text.trim()) { setError("Informe o texto do item."); return; }
    try { await onEdit(text); setError(null); setIsEditing(false); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível editar o item."); }
  };
  const handleKeys = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") { event.preventDefault(); cancel(); }
  };

  if (isEditing) {
    return (
      <form onSubmit={(event) => void save(event)} className="rounded-md border border-primary/30 bg-blue-50/30 p-2">
        <input autoFocus value={text} onChange={(event) => setText(event.target.value)} onKeyDown={handleKeys} disabled={pending} aria-label="Editar item do checklist" className="w-full rounded border border-border bg-white px-2 py-1 text-base text-text-primary outline-none focus:border-primary disabled:opacity-50" />
        {error ? <p className="mt-1 text-xs text-danger" role="alert">{error}</p> : null}
        <div className="mt-1.5 flex justify-end gap-1.5"><button type="button" onClick={cancel} disabled={pending} className="text-xs font-semibold text-text-muted">Cancelar</button><button type="submit" disabled={pending} className="rounded bg-primary px-2 py-1 text-xs font-semibold text-white disabled:opacity-50">Salvar</button></div>
      </form>
    );
  }

  return (
    <div className={`group flex w-full items-center gap-2 rounded-md px-1 py-1.5 transition-colors hover:bg-background-task focus-within:bg-background-task ${pending ? "opacity-60" : ""}`}>
      <button type="button" onClick={onToggle} disabled={pending} aria-label={item.completed ? `Reabrir ${item.text}` : `Concluir ${item.text}`} aria-pressed={item.completed} className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-sm border-2 disabled:cursor-wait ${item.completed ? "border-success" : "border-border-light bg-white"}`}>{item.completed ? <CheckIcon /> : null}</button>
      <span className={`min-w-0 flex-1 break-words text-base ${item.completed ? "text-text-muted line-through" : "text-text-primary"}`}>{item.text}</span>
      <div className="flex shrink-0 items-center opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        <button type="button" onClick={() => { setText(item.text); setError(null); setIsEditing(true); }} disabled={pending} aria-label={`Editar ${item.text}`} className="rounded p-1 text-text-muted hover:text-primary disabled:opacity-40"><EditIcon /></button>
        <button type="button" onClick={onDelete} disabled={pending} aria-label={`Excluir ${item.text}`} className="rounded p-1 text-text-muted hover:text-danger disabled:opacity-40"><DeleteIcon /></button>
      </div>
    </div>
  );
}
