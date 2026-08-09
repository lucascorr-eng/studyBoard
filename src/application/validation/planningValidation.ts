import { isPriority, isTaskStatus, type Priority, type TaskStatus } from "@/domain/entities";
import { getWeekStart, listWeeksForMonth } from "@/domain/calendarWeek";
import { isISODate, isYearMonth, type ISODate, type YearMonth } from "@/domain/types";

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export interface ImportantDateFormValues {
  title: string;
  date: ISODate | string;
  priority: Priority;
}

export interface TaskFormValues {
  title: string;
  description: string;
  dueDate: ISODate | string;
  status: TaskStatus;
  priority: Priority;
  weekStartDate: ISODate | string;
}

export function validateGoalText(text: string): string | null {
  return text.trim().length > 0 ? null : "Informe o texto da meta.";
}

export function validateImportantDate(values: ImportantDateFormValues, month: YearMonth): FieldErrors<keyof ImportantDateFormValues> {
  const errors: FieldErrors<keyof ImportantDateFormValues> = {};
  if (!values.title.trim()) errors.title = "Informe o título da atividade.";
  if (!isISODate(values.date)) errors.date = "Informe uma data válida.";
  else if (values.date.slice(0, 7) !== month) errors.date = "A data deve pertencer ao mês selecionado.";
  if (!isPriority(values.priority)) errors.priority = "Selecione uma prioridade válida.";
  return errors;
}

export function validateTask(values: TaskFormValues, month: YearMonth): FieldErrors<keyof TaskFormValues> {
  const errors: FieldErrors<keyof TaskFormValues> = {};
  if (!values.title.trim()) errors.title = "Informe o título da tarefa.";
  if (!values.description.trim()) errors.description = "Informe a descrição da tarefa.";
  if (!isISODate(values.dueDate)) errors.dueDate = "Informe uma data de entrega válida.";
  if (!isTaskStatus(values.status)) errors.status = "Selecione um status válido.";
  if (!isPriority(values.priority)) errors.priority = "Selecione uma prioridade válida.";
  if (!isISODate(values.weekStartDate)) errors.weekStartDate = "Selecione uma semana válida.";
  else if (!listWeeksForMonth(month).includes(getWeekStart(values.weekStartDate))) errors.weekStartDate = "A semana deve pertencer ao mês selecionado.";
  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0;
}

export function assertYearMonth(month: unknown): asserts month is YearMonth {
  if (!isYearMonth(month)) throw new Error("Mês de planejamento inválido.");
}
