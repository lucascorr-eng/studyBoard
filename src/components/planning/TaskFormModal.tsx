"use client";

import { useState, type FormEvent } from "react";
import { hasErrors, validateTask, type FieldErrors, type TaskFormValues } from "@/application/validation/planningValidation";
import type { Priority, Task, TaskStatus } from "@/domain/entities";
import { formatWeekLabel, listWeeksForMonth } from "@/domain/calendarWeek";
import type { ISODate, YearMonth } from "@/domain/types";

const statusOptions: Array<{ value: TaskStatus; label: string; dot: string; bg: string; border: string }> = [
  { value: "PENDING", label: "Pendente", dot: "bg-text-description", bg: "bg-slate-100", border: "border-text-description" },
  { value: "DOING", label: "Executando", dot: "bg-primary", bg: "bg-blue-50", border: "border-primary" },
  { value: "DONE", label: "Completo", dot: "bg-success", bg: "bg-green-50", border: "border-success" },
];
const priorityOptions: Array<{ value: Priority; label: string; dot: string; bg: string; border: string }> = [
  { value: "HIGH", label: "Alta", dot: "bg-danger", bg: "bg-red-50", border: "border-danger" },
  { value: "MEDIUM", label: "Média", dot: "bg-warning", bg: "bg-amber-50", border: "border-warning" },
  { value: "LOW", label: "Baixa", dot: "bg-primary", bg: "bg-blue-50", border: "border-primary" },
];
function XIcon() { return <svg className="h-5 w-5 text-text-description" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>; }

export function TaskFormModal({ isOpen, month, defaultWeekStart, initialValue, onClose, onSubmit }: { isOpen: boolean; month: YearMonth; defaultWeekStart: ISODate; initialValue?: Task | null; onClose: () => void; onSubmit: (values: TaskFormValues) => Promise<void> }) {
  const weeks = listWeeksForMonth(month);
  const emptyValues: TaskFormValues = { title: "", description: "", dueDate: "", status: "PENDING", priority: "HIGH", weekStartDate: weeks.includes(defaultWeekStart) ? defaultWeekStart : weeks[0] };
  const [values, setValues] = useState<TaskFormValues>(() => initialValue ? { title: initialValue.title, description: initialValue.description ?? "", dueDate: initialValue.dueDate, status: initialValue.status, priority: initialValue.priority, weekStartDate: initialValue.weekStartDate } : emptyValues);
  const [errors, setErrors] = useState<FieldErrors<keyof TaskFormValues>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;
  const setField = <K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) => { setValues((current) => ({ ...current, [field]: value })); setErrors((current) => ({ ...current, [field]: undefined })); };
  const submit = async (event: FormEvent) => {
    event.preventDefault(); if (isSubmitting) return;
    const nextErrors = validateTask(values, month); setErrors(nextErrors); setSubmitError(null);
    if (hasErrors(nextErrors)) return;
    setIsSubmitting(true);
    try { await onSubmit(values); } catch (cause) { setSubmitError(cause instanceof Error ? cause.message : "Não foi possível salvar a tarefa."); setIsSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="task-form-title">
      <form onSubmit={submit} className="flex max-h-[calc(100vh-2rem)] w-[500px] max-w-[calc(100vw-2rem)] flex-col gap-2.5 overflow-y-auto rounded-lg bg-white p-6 shadow-2xl">
        <div className="flex w-full items-center justify-between"><h2 id="task-form-title" className="text-xl font-bold text-text-primary">{initialValue ? "Editar Tarefa" : "Adicionar Tarefa"}</h2><button type="button" onClick={onClose} disabled={isSubmitting} aria-label="Fechar"><XIcon /></button></div>
        <label htmlFor="task-title" className="text-base font-medium text-text-description">Nome da Tarefa</label><input id="task-title" value={values.title} onChange={(event) => setField("title", event.target.value)} placeholder="Digite o nome da tarefa" className={`h-10 rounded-md border px-3 outline-none ${errors.title ? "border-danger" : "border-border-light"}`} />{errors.title ? <p className="text-xs text-danger">{errors.title}</p> : null}
        <label htmlFor="task-description" className="text-base font-medium text-text-description">Descrição da Tarefa</label><textarea id="task-description" value={values.description} onChange={(event) => setField("description", event.target.value)} placeholder="Digite a descrição da tarefa" rows={2} className={`resize-none rounded-md border px-3 py-2 outline-none ${errors.description ? "border-danger" : "border-border-light"}`} />{errors.description ? <p className="text-xs text-danger">{errors.description}</p> : null}
        <label htmlFor="task-due-date" className="text-base font-medium text-text-description">Data Final</label><input id="task-due-date" type="date" required value={values.dueDate} onChange={(event) => setField("dueDate", event.target.value)} className={`h-10 rounded-md border px-3 outline-none ${errors.dueDate ? "border-danger" : "border-border-light"}`} />{errors.dueDate ? <p className="text-xs text-danger">{errors.dueDate}</p> : null}
        <fieldset><legend className="mb-1.5 text-base font-medium text-text-description">Estado da Tarefa</legend><div className="flex flex-wrap gap-2">{statusOptions.map((option) => <button key={option.value} type="button" aria-pressed={values.status === option.value} onClick={() => setField("status", option.value)} className={`flex items-center gap-1.5 rounded-md px-4 py-2 ${option.bg} ${values.status === option.value ? "border-2" : "border"} ${option.border}`}><span className={`h-2 w-2 rounded-full ${option.dot}`} /><span className="text-base font-semibold">{option.label}</span></button>)}</div></fieldset>
        <label htmlFor="task-week" className="text-base font-medium text-text-description">Semana</label><select id="task-week" value={values.weekStartDate} onChange={(event) => setField("weekStartDate", event.target.value)} className={`h-10 rounded-md border bg-white px-3 outline-none ${errors.weekStartDate ? "border-danger" : "border-border-light"}`}>{weeks.map((week) => <option key={week} value={week}>{formatWeekLabel(week)}</option>)}</select>{errors.weekStartDate ? <p className="text-xs text-danger">{errors.weekStartDate}</p> : null}
        <fieldset><legend className="mb-1.5 text-base font-medium text-text-description">Prioridade</legend><div className="flex gap-2">{priorityOptions.map((option) => <button key={option.value} type="button" aria-pressed={values.priority === option.value} onClick={() => setField("priority", option.value)} className={`flex items-center gap-1.5 rounded-md px-4 py-2 ${option.bg} ${values.priority === option.value ? "border-2" : "border"} ${option.border}`}><span className={`h-2 w-2 rounded-[2px] ${option.dot}`} /><span className="text-base font-semibold">{option.label}</span></button>)}</div></fieldset>
        {submitError ? <p className="text-sm font-medium text-danger" role="alert">{submitError}</p> : null}
        <div className="mt-3 flex justify-end gap-2.5"><button type="button" onClick={onClose} disabled={isSubmitting} className="rounded-md border border-border px-5 py-2 text-md font-semibold text-text-description disabled:opacity-50">Cancelar</button><button type="submit" disabled={isSubmitting} className="rounded-md bg-primary px-5 py-2 text-md font-semibold text-white disabled:opacity-50">{isSubmitting ? "Salvando..." : initialValue ? "Salvar alterações" : "Salvar"}</button></div>
      </form>
    </div>
  );
}
