"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Task, TaskStatus } from "@/domain/entities";
import { TaskCard } from "./TaskCard";

export function KanbanColumn({ status, title, dotColor, tasks, isLoading, pendingIds, onStatusChange, onEdit, onDelete }: { status: TaskStatus; title: string; dotColor: string; tasks: Task[]; isLoading: boolean; pendingIds: string[]; onStatusChange: (task: Task, status: TaskStatus) => void; onEdit: (task: Task) => void; onDelete: (task: Task) => void }) {
  const { isOver, setNodeRef } = useDroppable({ id: status, data: { type: "column", status } });
  return (
    <section ref={setNodeRef} className={`flex min-w-[220px] flex-1 flex-col rounded-lg border p-3 transition-colors ${isOver ? "border-primary bg-blue-50/40" : "border-border bg-white"}`}>
      <div className="flex shrink-0 items-center gap-2"><span className={`h-2 w-2 rounded-sm ${dotColor}`} /><span className="text-sm font-semibold text-text-primary">{title}</span><span className="text-xs font-semibold text-text-muted">{tasks.length}</span></div>
      <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
        <div className="mt-2 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
          {isLoading ? Array.from({ length: 3 }, (_, index) => <div key={index} className="h-24 shrink-0 animate-pulse rounded-lg bg-background-task" />) : null}
          {!isLoading && tasks.map((task) => <TaskCard key={task.id} task={task} pending={pendingIds.includes(task.id)} onStatusChange={(next) => onStatusChange(task, next)} onEdit={() => onEdit(task)} onDelete={() => onDelete(task)} />)}
          {!isLoading && tasks.length === 0 ? <div className="flex min-h-24 flex-1 items-center justify-center rounded-lg border-2 border-dashed border-border-light px-3 text-center text-xs font-medium text-text-muted">Nenhuma tarefa nesta coluna</div> : null}
        </div>
      </SortableContext>
    </section>
  );
}
