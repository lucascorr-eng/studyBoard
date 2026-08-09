"use client";

import { useState, type FormEvent } from "react";
import { hasErrors, validateImportantDate, type FieldErrors, type ImportantDateFormValues } from "@/application/validation/planningValidation";
import type { ImportantDate, Priority } from "@/domain/entities";
import { getLastDateOfMonth } from "@/domain/calendarMonth";
import type { ISODate, YearMonth } from "@/domain/types";

const priorityOptions: Array<{ value: Priority; label: string; dot: string; bg: string; border: string }> = [
  { value: "HIGH", label: "Alta", dot: "bg-danger", bg: "bg-red-50", border: "border-danger" },
  { value: "MEDIUM", label: "Média", dot: "bg-warning", bg: "bg-amber-50", border: "border-warning" },
  { value: "LOW", label: "Baixa", dot: "bg-primary", bg: "bg-blue-50", border: "border-primary" },
];

function XIcon() { return <svg className="h-5 w-5 text-text-description" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>; }

export function AddDateModal({ isOpen, month, defaultDate, initialValue, onClose, onSubmit }: { isOpen: boolean; month: YearMonth; defaultDate: ISODate; initialValue?: ImportantDate | null; onClose: () => void; onSubmit: (values: ImportantDateFormValues) => Promise<void> }) {
  const [values, setValues] = useState<ImportantDateFormValues>(() => initialValue ? { title: initialValue.title, date: initialValue.date, priority: initialValue.priority } : { title: "", date: defaultDate, priority: "HIGH" });
  const [errors, setErrors] = useState<FieldErrors<keyof ImportantDateFormValues>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    const nextErrors = validateImportantDate(values, month);
    setErrors(nextErrors); setSubmitError(null);
    if (hasErrors(nextErrors)) return;
    setIsSubmitting(true);
    try { await onSubmit(values); } catch (cause) { setSubmitError(cause instanceof Error ? cause.message : "Não foi possível salvar a data importante."); setIsSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="important-date-title">
      <form onSubmit={submit} className="flex w-[460px] max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-lg bg-white p-6 shadow-2xl">
        <div className="flex w-full items-center justify-between"><h2 id="important-date-title" className="text-xl font-bold text-text-primary">{initialValue ? "Editar Data Importante" : "Adicionar Data Importante"}</h2><button type="button" onClick={onClose} disabled={isSubmitting} aria-label="Fechar"><XIcon /></button></div>
        <label htmlFor="important-date" className="text-base font-medium text-text-description">Data</label>
        <input id="important-date" type="date" required min={`${month}-01`} max={getLastDateOfMonth(month)} value={values.date} onChange={(event) => { setValues((current) => ({ ...current, date: event.target.value })); setErrors((current) => ({ ...current, date: undefined })); }} className={`h-10 w-full rounded-md border bg-white px-3 text-base outline-none ${errors.date ? "border-danger" : "border-border-light"}`} />
        {errors.date ? <p className="text-xs font-medium text-danger">{errors.date}</p> : null}
        <label htmlFor="important-title" className="text-base font-medium text-text-description">Nome da Atividade</label>
        <input id="important-title" type="text" required value={values.title} onChange={(event) => { setValues((current) => ({ ...current, title: event.target.value })); setErrors((current) => ({ ...current, title: undefined })); }} placeholder="Digite o nome da atividade" className={`h-10 w-full rounded-md border bg-white px-3 text-base outline-none placeholder:text-text-muted ${errors.title ? "border-danger" : "border-border-light"}`} />
        {errors.title ? <p className="text-xs font-medium text-danger">{errors.title}</p> : null}
        <fieldset><legend className="mb-2 text-base font-medium text-text-description">Prioridade</legend><div className="flex w-full gap-2">{priorityOptions.map((option) => { const selected = values.priority === option.value; return <button key={option.value} type="button" aria-pressed={selected} onClick={() => setValues((current) => ({ ...current, priority: option.value }))} className={`flex items-center gap-1.5 rounded-md px-4 py-2 ${option.bg} ${selected ? "border-2" : "border"} ${option.border}`}><span className={`h-2 w-2 rounded-[2px] ${option.dot}`} /><span className="text-base font-semibold">{option.label}</span></button>; })}</div></fieldset>
        {submitError ? <p className="text-sm font-medium text-danger" role="alert">{submitError}</p> : null}
        <div className="mt-3 flex w-full items-center justify-end gap-2.5"><button type="button" onClick={onClose} disabled={isSubmitting} className="rounded-md border border-border bg-white px-5 py-2 text-md font-semibold text-text-description disabled:opacity-50">Cancelar</button><button type="submit" disabled={isSubmitting} className="rounded-md bg-primary px-5 py-2 text-md font-semibold text-white disabled:opacity-50">{isSubmitting ? "Salvando..." : initialValue ? "Salvar alterações" : "Salvar"}</button></div>
      </form>
    </div>
  );
}
