"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { KanbanColumn } from "@/components/kanban/KanbanColumn";
import { useTaskStore } from "@/store/useTaskStore";
import type { CreateTaskInput, ITask, TaskStatus } from "@/types/task";
import { isTaskStatus } from "@/types/task";

const columns: Array<{ status: TaskStatus; title: string }> = [
  { status: "PENDING", title: "Pendentes" },
  { status: "DOING", title: "Executando" },
  { status: "DONE", title: "Completo" },
];

const getTodayIsoDate = (): string => new Date().toISOString().slice(0, 10);

const createDemoTasks = (): CreateTaskInput[] => {
  const now = new Date();

  return [
    {
      title: "Configurar Next.js e Tailwind CSS",
      description: "Fundação do Study Board com App Router, tokens e tipagem estrita.",
      status: "DONE",
      priority: "HIGH",
      dueDate: getTodayIsoDate(),
      weekNumber: 1,
      monthNumber: now.getMonth() + 1,
      yearNumber: now.getFullYear(),
    },
    {
      title: "Desenvolver a camada de estado com Zustand",
      description: "Persistência em localStorage isolada via service.",
      status: "DOING",
      priority: "MEDIUM",
      dueDate: getTodayIsoDate(),
      weekNumber: 1,
      monthNumber: now.getMonth() + 1,
      yearNumber: now.getFullYear(),
    },
    {
      title: "Criar testes de integração e UI",
      description: "Preparar cobertura para fluxos críticos do Kanban.",
      status: "PENDING",
      priority: "LOW",
      dueDate: getTodayIsoDate(),
      weekNumber: 1,
      monthNumber: now.getMonth() + 1,
      yearNumber: now.getFullYear(),
    },
  ];
};

const groupTasksByStatus = (tasks: ITask[]): Record<TaskStatus, ITask[]> => ({
  PENDING: tasks.filter((task) => task.status === "PENDING"),
  DOING: tasks.filter((task) => task.status === "DOING"),
  DONE: tasks.filter((task) => task.status === "DONE"),
});

const getDropTargetStatus = (event: DragEndEvent): TaskStatus | null => {
  const over = event.over;

  if (!over) {
    return null;
  }

  if (isTaskStatus(over.id)) {
    return over.id;
  }

  const overStatus = over.data.current?.status;

  if (isTaskStatus(overStatus)) {
    return overStatus;
  }

  return null;
};

export function KanbanBoard() {
  const tasks = useTaskStore((state) => state.tasks);
  const loadTasks = useTaskStore((state) => state.loadTasks);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTaskStatus = useTaskStore((state) => state.updateTaskStatus);
  const hasSeededDemoTasks = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const tasksByStatus = useMemo(() => groupTasksByStatus(tasks), [tasks]);

  useEffect(() => {
    const loadedTasks = loadTasks();

    if (loadedTasks.length > 0 || hasSeededDemoTasks.current) {
      return;
    }

    hasSeededDemoTasks.current = true;
    createDemoTasks().forEach((task) => addTask(task));
  }, [addTask, loadTasks]);

  const handleDragEnd = (event: DragEndEvent): void => {
    const { active } = event;
    const nextStatus = getDropTargetStatus(event);

    if (!nextStatus || typeof active.id !== "string") {
      return;
    }

    const activeTask = tasks.find((task) => task.id === active.id);

    if (!activeTask || activeTask.status === nextStatus) {
      return;
    }

    updateTaskStatus(activeTask.id, nextStatus);
  };

  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-lg px-xl py-xl animate-fadeIn">
      {/* Board Header Section */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-md border-b border-border/40 pb-lg">
        <div className="flex flex-col gap-xs">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-text-muted">
            Estudos & Organização
          </p>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Quadro Kanban</h1>
          <p className="max-w-[480px] text-base text-text-description leading-relaxed">
            Monitore suas tarefas acadêmicas. Arraste e solte os cartões para atualizar o status em tempo real.
          </p>
        </div>

        {/* Board Overview/Statistics Mini-Badges */}
        <div className="flex items-center gap-sm">
          <div className="flex flex-col rounded-lg border border-border/60 bg-background-card px-md py-sm shadow-sm min-w-[80px]">
            <span className="text-xs text-text-muted font-semibold">Total</span>
            <span className="text-lg font-bold text-text-primary mt-1">{tasks.length}</span>
          </div>
          <div className="flex flex-col rounded-lg border border-border/60 bg-background-card px-md py-sm shadow-sm min-w-[80px]">
            <span className="text-xs text-text-muted font-semibold">Concluído</span>
            <span className="text-lg font-bold text-success mt-1">
              {tasksByStatus.DONE.length}
            </span>
          </div>
        </div>
      </header>

      {/* Columns Grid */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <div className="grid flex-1 grid-cols-1 gap-lg lg:grid-cols-3 mt-lg">
          {columns.map((column) => (
            <KanbanColumn
              key={column.status}
              status={column.status}
              title={column.title}
              tasks={tasksByStatus[column.status]}
            />
          ))}
        </div>
      </DndContext>
    </section>
  );
}
