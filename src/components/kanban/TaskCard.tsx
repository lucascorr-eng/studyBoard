"use client";

import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import type { ITask } from "@/types/task";

interface TaskCardProps {
  task: ITask;
}

const priorityConfig: Record<
  ITask["priority"],
  { badgeClass: string; dotClass: string; label: string }
> = {
  LOW: {
    badgeClass: "bg-success/10 text-success border border-success/20",
    dotClass: "bg-success",
    label: "Baixa",
  },
  MEDIUM: {
    badgeClass: "bg-warning/10 text-warning border border-warning/20",
    dotClass: "bg-warning",
    label: "Média",
  },
  HIGH: {
    badgeClass: "bg-danger/10 text-danger border border-danger/20",
    dotClass: "bg-danger",
    label: "Alta",
  },
};

export function TaskCard({ task }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "task",
      taskId: task.id,
      status: task.status,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priority = priorityConfig[task.priority];

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`cursor-grab rounded-lg border bg-background-card p-md shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all active:cursor-grabbing ${
        isDragging
          ? "z-50 scale-105 border-primary bg-background-card shadow-lg opacity-90 rotate-[1deg]"
          : "border-border hover:-translate-y-[1px] hover:border-border-light hover:shadow-[0_4px_12px_rgba(15,23,42,0.06)]"
      }`}
    >
      <div className="flex items-start justify-between gap-md">
        <h3 className="text-md font-semibold text-text-primary leading-tight line-clamp-2">
          {task.title}
        </h3>
        <span
          className={`shrink-0 flex items-center gap-xs rounded-full px-sm py-[2px] text-xs font-semibold ${priority.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${priority.dotClass}`} />
          {priority.label}
        </span>
      </div>

      {task.description ? (
        <p className="mt-sm text-base text-text-description leading-relaxed line-clamp-3">
          {task.description}
        </p>
      ) : null}

      <div className="mt-md flex items-center justify-between border-t border-border-light/40 pt-sm text-sm font-medium text-text-muted">
        <div className="flex items-center gap-xs">
          <svg
            className="h-4 w-4 text-text-muted/80"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span className="text-xs">Entrega</span>
        </div>
        <time className="text-xs font-bold text-text-secondary" dateTime={task.dueDate}>
          {task.dueDate}
        </time>
      </div>
    </article>
  );
}
