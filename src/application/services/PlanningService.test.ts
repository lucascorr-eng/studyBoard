import { describe, expect, it } from "vitest";
import { createRepositories } from "@/infrastructure/repositories/LocalRepositories";
import { MemoryStorageDriver } from "@/infrastructure/storage/MemoryStorageDriver";
import { EntityFactory, type Clock, type IdGenerator } from "@/domain/factories";
import { PlanningService } from "./PlanningService";

const createFixture = () => {
  let sequence = 0;
  let currentTime = "2026-08-08T10:00:00.000Z";
  const ids: IdGenerator = { generate: () => `id-${++sequence}` };
  const clock: Clock = { now: () => currentTime };
  const repositories = createRepositories(new MemoryStorageDriver());
  const service = new PlanningService(repositories, new EntityFactory(ids, clock), clock, "local-user");
  return { repositories, service, setTime: (value: string) => { currentTime = value; } };
};

describe("PlanningService", () => {
  it("executa CRUD das três coleções e preserva isolamento temporal", async () => {
    const { service, setTime } = createFixture();
    const goal = await service.createGoal("2026-09", "  Estudar React  ");
    const importantDate = await service.createImportantDate("2026-09", { title: " Prova ", date: "2026-09-10", priority: "HIGH" });
    const task = await service.createTask("2026-09", { title: " Projeto ", description: " Entrega final ", dueDate: "2026-12-20", status: "PENDING", priority: "MEDIUM", weekStartDate: "2026-08-30" });
    expect(await service.loadMonth("2026-09")).toMatchObject({ goals: [{ text: "Estudar React" }], importantDates: [{ title: "Prova" }], tasks: [{ title: "Projeto", weekStartDate: "2026-08-30" }] });

    setTime("2026-08-09T10:00:00.000Z");
    const updatedGoal = await service.updateGoal(goal.id, { completed: true });
    const updatedDate = await service.updateImportantDate(importantDate.id, "2026-09", { title: "Prova final", date: "2026-09-11", priority: "MEDIUM" });
    const updatedTask = await service.updateTask(task.id, "2026-09", { title: "Projeto final", description: "Revisado", dueDate: "2027-01-10", status: "DOING", priority: "HIGH", weekStartDate: "2026-09-06" });
    expect(updatedGoal).toMatchObject({ completed: true, createdAt: "2026-08-08T10:00:00.000Z", updatedAt: "2026-08-09T10:00:00.000Z" });
    expect(updatedDate).toMatchObject({ priority: "MEDIUM", date: "2026-09-11" });
    expect(updatedTask).toMatchObject({ status: "DOING", dueDate: "2027-01-10" });

    setTime("2026-08-10T10:00:00.000Z");
    const completedTask = await service.updateTaskStatus(task.id, "DONE");
    expect(completedTask).toMatchObject({ status: "DONE", title: "Projeto final", updatedAt: "2026-08-10T10:00:00.000Z" });

    await service.deleteGoal(goal.id); await service.deleteImportantDate(importantDate.id); await service.deleteTask(task.id);
    expect(await service.loadMonth("2026-09")).toEqual({ goals: [], importantDates: [], tasks: [] });
  });

  it("impede editar ou excluir registros de outro usuário", async () => {
    const { repositories, service } = createFixture();
    await repositories.monthlyGoals.save({ id: "foreign", userId: "other-user", month: "2026-09", text: "Outra", completed: false, createdAt: "2026-08-08T10:00:00.000Z", updatedAt: "2026-08-08T10:00:00.000Z" });
    await expect(service.deleteGoal("foreign")).rejects.toThrow("usuário atual");
  });
});
