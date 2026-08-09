import { describe, expect, it, vi } from "vitest";
import type { PlanningOperations, PlanningSnapshot } from "@/application/services/PlanningService";
import type { ImportantDateFormValues, TaskFormValues } from "@/application/validation/planningValidation";
import type { ImportantDate, MonthlyGoal, Task } from "@/domain/entities";
import { createPlanningStore } from "./usePlanningStore";

const empty = (): PlanningSnapshot => ({ goals: [], importantDates: [], tasks: [] });
class FakePlanningService implements PlanningOperations {
  resolvers = new Map<string, (value: PlanningSnapshot) => void>();
  loadMonth(month: string) { return new Promise<PlanningSnapshot>((resolve) => this.resolvers.set(month, resolve)); }
  async createGoal(): Promise<MonthlyGoal> { throw new Error("not implemented"); }
  async updateGoal(): Promise<MonthlyGoal> { throw new Error("not implemented"); }
  async deleteGoal(): Promise<void> { throw new Error("not implemented"); }
  async createImportantDate(): Promise<ImportantDate> { throw new Error("not implemented"); }
  async updateImportantDate(): Promise<ImportantDate> { throw new Error("not implemented"); }
  async deleteImportantDate(): Promise<void> { throw new Error("not implemented"); }
  async createTask(_month: string, _values: TaskFormValues): Promise<Task> { throw new Error("not implemented"); }
  async updateTask(_id: string, _month: string, _values: TaskFormValues): Promise<Task> { throw new Error("not implemented"); }
  async updateTaskStatus(): Promise<Task> { throw new Error("not implemented"); }
  async deleteTask(): Promise<void> { throw new Error("not implemented"); }
}

describe("usePlanningStore", () => {
  it("ignora resposta atrasada de um mês anterior", async () => {
    const service = new FakePlanningService();
    const store = createPlanningStore(service);
    const august = store.getState().loadMonth("2026-08");
    const september = store.getState().loadMonth("2026-09");
    service.resolvers.get("2026-09")?.(empty());
    await september;
    const oldGoal: MonthlyGoal = { id: "old", userId: "local-user", month: "2026-08", text: "Agosto", completed: false, createdAt: "2026-08-01T00:00:00.000Z", updatedAt: "2026-08-01T00:00:00.000Z" };
    service.resolvers.get("2026-08")?.({ ...empty(), goals: [oldGoal] });
    await august;
    expect(store.getState()).toMatchObject({ loadedMonth: "2026-09", goals: [], isLoading: false });
  });
});

describe("atualização de status compartilhada", () => {
  const task: Task = { id: "task-1", userId: "local-user", title: "Tarefa", description: "Descrição", dueDate: "2026-09-03", status: "PENDING", priority: "HIGH", weekStartDate: "2026-08-30", createdAt: "2026-08-01T00:00:00.000Z", updatedAt: "2026-08-01T00:00:00.000Z" };

  it("atualiza otimisticamente e confirma o registro persistido", async () => {
    const service = new FakePlanningService();
    let resolveStatus!: (task: Task) => void;
    service.updateTaskStatus = vi.fn(() => new Promise<Task>((resolve) => { resolveStatus = resolve; }));
    const store = createPlanningStore(service);
    const loading = store.getState().loadMonth("2026-09");
    service.resolvers.get("2026-09")?.({ ...empty(), tasks: [task] });
    await loading;

    const updating = store.getState().updateTaskStatus(task.id, "DOING");
    expect(store.getState().tasks[0].status).toBe("DOING");
    expect(store.getState().pendingIds).toContain(task.id);
    resolveStatus({ ...task, status: "DOING", updatedAt: "2026-08-02T00:00:00.000Z" });
    await updating;

    expect(store.getState().tasks[0]).toMatchObject({ status: "DOING", updatedAt: "2026-08-02T00:00:00.000Z" });
    expect(store.getState().pendingIds).not.toContain(task.id);
  });

  it("restaura o status quando a persistência falha", async () => {
    const service = new FakePlanningService();
    service.updateTaskStatus = vi.fn().mockRejectedValue(new Error("Falha ao salvar"));
    const store = createPlanningStore(service);
    const loading = store.getState().loadMonth("2026-09");
    service.resolvers.get("2026-09")?.({ ...empty(), tasks: [task] });
    await loading;

    await expect(store.getState().updateTaskStatus(task.id, "DONE")).rejects.toThrow("Falha ao salvar");
    expect(store.getState()).toMatchObject({ tasks: [task], pendingIds: [], taskMutationError: "Falha ao salvar" });
  });
});
