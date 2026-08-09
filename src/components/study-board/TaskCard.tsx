"use client";

import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import type { Task, TaskStatus } from "@/domain/entities";

const priorityConfig = {
  HIGH: { label: "Alta", className: "bg-red-50 text-danger" },
  MEDIUM: { label: "Média", className: "bg-amber-50 text-warning" },
  LOW: { label: "Baixa", className: "bg-blue-50 text-primary" },
} as const;

const formatDate = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

export function TaskCardPreview({ task }: { task: Task }) {
  const priority = priorityConfig[task.priority];
  return (
    <article className="w-[260px] rounded-lg border border-primary bg-white p-3 shadow-xl">
      <div className="flex items-start justify-between gap-2"><strong className="text-sm text-text-primary">{task.title}</strong><span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${priority.className}`}>{priority.label}</span></div>
      {task.description ? <p className="mt-1 line-clamp-2 text-xs text-text-description">{task.description}</p> : null}
      <p className="mt-2 text-[11px] font-medium text-text-muted">Entrega {formatDate(task.dueDate)}</p>
    </article>
  );
}

export function TaskCard({ task, pending, onStatusChange, onEdit, onDelete }: { task: Task; pending: boolean; onStatusChange: (status: TaskStatus) => void; onEdit: () => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id, disabled: pending, data: { type: "task", status: task.status } });
  const priority = priorityConfig[task.priority];
  return (
    <article ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`group rounded-lg border border-border bg-background-task p-3 transition-shadow ${isDragging ? "opacity-30" : "hover:shadow-sm"} ${pending ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-2">
        <button type="button" {...attributes} {...listeners} disabled={pending} aria-label={`Arrastar ${task.title}`} className="mt-0.5 cursor-grab touch-none text-text-muted active:cursor-grabbing disabled:cursor-wait">⠿</button>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2"><h3 className="line-clamp-2 text-sm font-semibold text-text-primary">{task.title}</h3><span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${priority.className}`}>{priority.label}</span></div>
          {task.description ? <p className="mt-1 line-clamp-2 text-xs text-text-description">{task.description}</p> : null}
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-border-light pt-2">
            <span className="text-[11px] font-medium text-text-muted">Entrega {formatDate(task.dueDate)}</span>
            <div className="flex items-center gap-1">
              <select aria-label={`Alterar status de ${task.title}`} value={task.status} disabled={pending} onChange={(event) => onStatusChange(event.target.value as TaskStatus)} className="max-w-[92px] rounded border border-border bg-white px-1 py-0.5 text-[10px] text-text-description disabled:opacity-50"><option value="PENDING">Pendente</option><option value="DOING">Executando</option><option value="DONE">Completo</option></select>
              <button type="button" onClick={onEdit} disabled={pending} aria-label={`Editar ${task.title}`} className="px-1 text-xs text-text-muted hover:text-primary disabled:opacity-40">✎</button>
              <button type="button" onClick={onDelete} disabled={pending} aria-label={`Excluir ${task.title}`} className="px-1 text-xs text-text-muted hover:text-danger disabled:opacity-40">×</button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
