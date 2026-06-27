"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { TaskCard } from "@/components/kanban/TaskCard";
import type { ITask, TaskStatus } from "@/types/task";

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  tasks: ITask[];
}

const columnAccentStyles: Record<TaskStatus, { dot: string; bg: string; text: string; border: string }> = {
  PENDING: {
    dot: "bg-warning shadow-sm shadow-warning/30",
    bg: "bg-warning/5",
    text: "text-warning",
    border: "border-warning/10",
  },
  DOING: {
    dot: "bg-primary shadow-sm shadow-primary/30",
    bg: "bg-primary/5",
    text: "text-primary",
    border: "border-primary/10",
  },
  DONE: {
    dot: "bg-success shadow-sm shadow-success/30",
    bg: "bg-success/5",
    text: "text-success",
    border: "border-success/10",
  },
};

export function KanbanColumn({ status, title, tasks }: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: status,
    data: {
      type: "column",
      status,
    },
  });

  const accent = columnAccentStyles[status];

  return (
    <section
      ref={setNodeRef}
      className={`flex min-h-[580px] flex-1 flex-col rounded-xl border p-lg transition-all duration-200 ${
        isOver
          ? "border-primary bg-primary/[0.03] shadow-inner scale-[1.01]"
          : "border-border/80 bg-background-task/40 shadow-sm"
      }`}
    >
      {/* Column Header */}
      <header className="mb-lg flex items-center justify-between">
        <div className="flex items-center gap-sm">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-full ${accent.dot}`}
          />
          <h2 className="text-md font-bold text-text-primary tracking-tight">{title}</h2>
        </div>

        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full border border-border/80 bg-background-card px-1.5 text-xs font-bold text-text-muted">
          {tasks.length}
        </span>
      </header>

      {/* Sortable Area */}
      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-1 flex-col gap-md">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}

          {tasks.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border-2 border-dashed border-border/60 py-xl px-md text-center">
              <span className="text-base text-text-muted/60 font-medium">Nenhuma tarefa</span>
              <span className="text-xs text-text-muted/40 mt-xs">Arraste um cartão aqui</span>
            </div>
          ) : null}
        </div>
      </SortableContext>
    </section>
  );
}
