// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { DragEndEvent } from "@dnd-kit/core";
import type { Task } from "@/domain/entities";
import { getDropTargetStatus, KanbanBoard } from "./KanbanBoard";

afterEach(cleanup);

const createTask = (id: string, weekStartDate: string, status: Task["status"]): Task => ({ id, userId: "local-user", title: `Tarefa ${id}`, description: "Descrição", dueDate: "2026-09-03", status, priority: "HIGH", weekStartDate, createdAt: "2026-08-01T00:00:00.000Z", updatedAt: "2026-08-01T00:00:00.000Z" });
const baseProps = { weekStart: "2026-08-30" as const, isLoading: false, loadError: null, mutationError: null, pendingIds: [], onPreviousWeek: vi.fn(), onNextWeek: vi.fn(), onRetry: vi.fn(), onDismissError: vi.fn(), onAddTask: vi.fn(), onEditTask: vi.fn(), onDeleteTask: vi.fn() };

describe("KanbanBoard", () => {
  it("exibe somente a semana selecionada e distribui por status", () => {
    render(<KanbanBoard {...baseProps} tasks={[createTask("pending", "2026-08-30", "PENDING"), createTask("done", "2026-08-30", "DONE"), createTask("other", "2026-09-06", "DOING")]} onStatusChange={vi.fn()} />);
    expect(screen.getByText("Tarefa pending")).toBeTruthy();
    expect(screen.getByText("Tarefa done")).toBeTruthy();
    expect(screen.queryByText("Tarefa other")).toBeNull();
    expect(screen.getByText("2 total · 1 concluídas")).toBeTruthy();
  });

  it("permite alterar status sem usar arraste", () => {
    const onStatusChange = vi.fn().mockResolvedValue(undefined);
    render(<KanbanBoard {...baseProps} tasks={[createTask("one", "2026-08-30", "PENDING")]} onStatusChange={onStatusChange} />);
    fireEvent.change(screen.getByLabelText("Alterar status de Tarefa one"), { target: { value: "DOING" } });
    expect(onStatusChange).toHaveBeenCalledWith("one", "DOING");
  });

  it("resolve coluna e card como destinos de drop", () => {
    const event = { over: { id: "DONE", data: { current: { type: "column", status: "DONE" } } } } as unknown as DragEndEvent;
    expect(getDropTargetStatus(event)).toBe("DONE");
    expect(getDropTargetStatus({ ...event, over: null })).toBeNull();
  });
});
