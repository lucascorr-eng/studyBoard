"use client";

import type { Priority, Task, TaskStatus } from "@/domain/entities";
import { formatWeekLabel } from "@/domain/calendarWeek";
import { ItemActions } from "./ItemActions";

const priorityBar: Record<Priority, string> = { HIGH: "bg-danger", MEDIUM: "bg-warning", LOW: "bg-primary" };
const statusStyles: Record<TaskStatus, { bg: string; text: string; label: string }> = {
  PENDING: { bg: "bg-red-50", text: "text-danger", label: "Pendente" },
  DOING: { bg: "bg-blue-50", text: "text-primary", label: "Executando" },
  DONE: { bg: "bg-green-50", text: "text-success", label: "Completo" },
};
const formatDate = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
function PlusCircleIcon() { return <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>; }

export function TasksTable({ tasks, isLoading, pendingIds, onAddTask, onEdit, onDelete }: { tasks: Task[]; isLoading: boolean; pendingIds: string[]; onAddTask: () => void; onEdit: (task: Task) => void; onDelete: (task: Task) => void }) {
  return (
    <div className="flex min-h-[250px] flex-1 flex-col gap-2 rounded-lg bg-white p-4 pt-5">
      <div className="flex w-full items-center justify-between"><span className="text-lg font-semibold text-text-primary">Tarefas do Mês</span><button onClick={onAddTask} className="flex items-center gap-1.5 rounded-md bg-primary px-[10px] py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary/90"><PlusCircleIcon />Adicionar Tarefa</button></div>
      <div className="h-2" />
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {isLoading ? <div className="grid grid-cols-1 gap-[10px] md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-[58px] animate-pulse rounded-md bg-background-task" />)}</div> : null}
        {!isLoading && tasks.length === 0 ? <p className="py-10 text-center text-sm font-medium text-text-muted">Nenhuma tarefa planejada para este mês.</p> : null}
        <div className="grid grid-cols-1 gap-[10px] md:grid-cols-2 xl:grid-cols-3">
          {tasks.map((task) => { const status = statusStyles[task.status]; return <div key={task.id} className="group flex min-w-0 gap-2 rounded-md border border-border bg-background-task px-[10px] py-2">
            <span className={`w-[3px] shrink-0 rounded-sm ${priorityBar[task.priority]}`} />
            <div className="min-w-0 flex-1"><div className="flex items-start gap-1"><span className="min-w-0 flex-1 truncate text-xs font-semibold text-text-primary" title={task.title}>{task.title}</span><ItemActions disabled={pendingIds.includes(task.id)} onEdit={() => onEdit(task)} onDelete={() => onDelete(task)} /></div><div className="mt-1 flex flex-wrap items-center gap-1.5"><span className="text-xs font-medium text-text-description">{formatDate(task.dueDate)}</span><span className={`rounded-sm px-1.5 py-0.5 text-[10px] font-semibold ${status.bg} ${status.text}`}>{status.label}</span><span className="truncate text-[10px] font-medium text-text-muted" title={formatWeekLabel(task.weekStartDate)}>{formatWeekLabel(task.weekStartDate)}</span></div></div>
          </div>; })}
        </div>
      </div>
      <div className="flex w-full items-center gap-4 px-1">{[["bg-danger","Alta"],["bg-warning","Média"],["bg-primary","Baixa"]].map(([color,label]) => <div key={label} className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-sm ${color}`} /><span className="text-xs font-medium text-text-description">{label}</span></div>)}</div>
    </div>
  );
}
