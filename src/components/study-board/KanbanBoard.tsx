"use client";

import { useMemo, useState } from "react";
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCorners, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import type { Task, TaskStatus } from "@/domain/entities";
import { isTaskStatus } from "@/domain/entities";
import { formatWeekLabel } from "@/domain/calendarWeek";
import { getTasksForWeek, groupTasksByStatus } from "@/domain/taskBoard";
import type { ISODate } from "@/domain/types";
import { KanbanColumn } from "./KanbanColumn";
import { TaskCardPreview } from "./TaskCard";

const columns: Array<{ status: TaskStatus; title: string; dotColor: string }> = [
  { status: "PENDING", title: "Pendentes", dotColor: "bg-warning" },
  { status: "DOING", title: "Executando", dotColor: "bg-primary" },
  { status: "DONE", title: "Completo", dotColor: "bg-success" },
];

export function getDropTargetStatus(event: DragEndEvent): TaskStatus | null {
  if (!event.over) return null;
  if (isTaskStatus(event.over.id)) return event.over.id;
  const status = event.over.data.current?.status;
  return isTaskStatus(status) ? status : null;
}

function PlusCircleIcon() { return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>; }

export function KanbanBoard({ tasks, weekStart, isLoading, loadError, mutationError, pendingIds, onPreviousWeek, onNextWeek, onRetry, onDismissError, onAddTask, onEditTask, onDeleteTask, onStatusChange }: { tasks: Task[]; weekStart: ISODate | null; isLoading: boolean; loadError: string | null; mutationError: string | null; pendingIds: string[]; onPreviousWeek: () => void; onNextWeek: () => void; onRetry: () => void; onDismissError: () => void; onAddTask: () => void; onEditTask: (task: Task) => void; onDeleteTask: (task: Task) => void; onStatusChange: (id: string, status: TaskStatus) => Promise<void> }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const weeklyTasks = useMemo(() => weekStart ? getTasksForWeek(tasks, weekStart) : [], [tasks, weekStart]);
  const grouped = useMemo(() => groupTasksByStatus(weeklyTasks), [weeklyTasks]);
  const activeTask = activeId ? weeklyTasks.find((task) => task.id === activeId) ?? null : null;

  const changeStatus = (task: Task, status: TaskStatus) => {
    if (task.status === status || pendingIds.includes(task.id)) return;
    void onStatusChange(task.id, status).catch(() => undefined);
  };
  const handleDragStart = (event: DragStartEvent) => { if (typeof event.active.id === "string") setActiveId(event.active.id); };
  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const status = getDropTargetStatus(event);
    const task = weeklyTasks.find((item) => item.id === event.active.id);
    if (status && task) changeStatus(task, status);
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3 rounded-lg bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1.5">
        <div className="flex flex-wrap items-center gap-4"><h2 className="text-xl font-semibold text-text-primary">Quadro Semanal</h2><div className="flex items-center gap-2 rounded-md border border-border px-2 py-1"><button type="button" onClick={onPreviousWeek} disabled={!weekStart} aria-label="Semana anterior" className="font-semibold text-text-muted disabled:opacity-30">&lt;</button><span className="min-w-[190px] text-center text-xs font-semibold text-text-secondary">{weekStart ? formatWeekLabel(weekStart) : "Carregando semana..."}</span><button type="button" onClick={onNextWeek} disabled={!weekStart} aria-label="Próxima semana" className="font-semibold text-text-primary disabled:opacity-30">&gt;</button></div></div>
        <div className="flex items-center gap-3"><span className="text-xs font-semibold text-text-muted">{weeklyTasks.length} total · {grouped.DONE.length} concluídas</span><button type="button" onClick={onAddTask} disabled={!weekStart} className="flex items-center gap-1.5 rounded-[10px] bg-primary px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-primary/90 disabled:opacity-50"><PlusCircleIcon />Nova Tarefa</button></div>
      </div>
      {loadError ? <div className="flex items-center justify-between rounded-md border border-danger/30 bg-red-50 px-3 py-2 text-xs text-danger" role="alert"><span>{loadError}</span><button type="button" onClick={onRetry} className="font-semibold underline">Tentar novamente</button></div> : null}
      {mutationError ? <div className="flex items-center justify-between rounded-md border border-warning/40 bg-amber-50 px-3 py-2 text-xs text-text-description" role="alert"><span>{mutationError} O status anterior foi restaurado.</span><button type="button" onClick={onDismissError} aria-label="Fechar aviso" className="font-bold">×</button></div> : null}
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragCancel={() => setActiveId(null)} onDragEnd={handleDragEnd}>
        <div role="region" aria-label="Colunas do quadro semanal" tabIndex={0} className="flex min-h-0 flex-1 gap-4 overflow-x-auto px-1 pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:px-4">
          {columns.map((column) => <KanbanColumn key={column.status} {...column} tasks={grouped[column.status]} isLoading={isLoading} pendingIds={pendingIds} onStatusChange={changeStatus} onEdit={onEditTask} onDelete={onDeleteTask} />)}
        </div>
        <DragOverlay>{activeTask ? <TaskCardPreview task={activeTask} /> : null}</DragOverlay>
      </DndContext>
    </div>
  );
}
