import { describe, expect, it } from "vitest";
import type { Task } from "./entities";
import { getTasksForWeek, groupTasksByStatus } from "./taskBoard";

const task = (id: string, weekStartDate: string, status: Task["status"], priority: Task["priority"]): Task => ({ id, userId: "local-user", title: id, dueDate: "2026-09-03", status, priority, weekStartDate, createdAt: "2026-08-01T00:00:00.000Z", updatedAt: "2026-08-01T00:00:00.000Z" });

describe("taskBoard", () => {
  it("filtra pela igualdade exata da semana e ordena por prioridade", () => {
    const result = getTasksForWeek([
      task("low", "2026-08-30", "PENDING", "LOW"),
      task("other", "2026-08-23", "PENDING", "HIGH"),
      task("high", "2026-08-30", "PENDING", "HIGH"),
    ], "2026-08-30");
    expect(result.map((item) => item.id)).toEqual(["high", "low"]);
  });

  it("distribui tarefas entre os três estados", () => {
    const grouped = groupTasksByStatus([
      task("pending", "2026-08-30", "PENDING", "LOW"),
      task("doing", "2026-08-30", "DOING", "LOW"),
      task("done", "2026-08-30", "DONE", "LOW"),
    ]);
    expect(Object.fromEntries(Object.entries(grouped).map(([status, items]) => [status, items.length]))).toEqual({ PENDING: 1, DOING: 1, DONE: 1 });
  });
});
