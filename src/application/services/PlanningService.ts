import type { Repositories } from "@/application/repositories";
import { assertYearMonth, hasErrors, validateGoalText, validateImportantDate, validateTask, type ImportantDateFormValues, type TaskFormValues } from "@/application/validation/planningValidation";
import type { Clock, EntityFactory } from "@/domain/factories";
import { isTaskStatus, type ImportantDate, type MonthlyGoal, type Task, type TaskStatus } from "@/domain/entities";
import type { EntityId, YearMonth } from "@/domain/types";

export interface PlanningSnapshot {
  goals: MonthlyGoal[];
  importantDates: ImportantDate[];
  tasks: Task[];
}

export interface PlanningOperations {
  loadMonth(month: YearMonth): Promise<PlanningSnapshot>;
  createGoal(month: YearMonth, text: string): Promise<MonthlyGoal>;
  updateGoal(id: EntityId, changes: Partial<Pick<MonthlyGoal, "text" | "completed">>): Promise<MonthlyGoal>;
  deleteGoal(id: EntityId): Promise<void>;
  createImportantDate(month: YearMonth, values: ImportantDateFormValues): Promise<ImportantDate>;
  updateImportantDate(id: EntityId, month: YearMonth, values: ImportantDateFormValues): Promise<ImportantDate>;
  deleteImportantDate(id: EntityId): Promise<void>;
  createTask(month: YearMonth, values: TaskFormValues): Promise<Task>;
  updateTask(id: EntityId, month: YearMonth, values: TaskFormValues): Promise<Task>;
  updateTaskStatus(id: EntityId, status: TaskStatus): Promise<Task>;
  deleteTask(id: EntityId): Promise<void>;
}

export class PlanningService implements PlanningOperations {
  constructor(
    private readonly repositories: Repositories,
    private readonly factory: EntityFactory,
    private readonly clock: Clock,
    private readonly userId: EntityId,
  ) {}

  async loadMonth(month: YearMonth): Promise<PlanningSnapshot> {
    assertYearMonth(month);
    const [goals, importantDates, tasks] = await Promise.all([
      this.repositories.monthlyGoals.listByMonth(this.userId, month),
      this.repositories.importantDates.listByMonth(this.userId, month),
      this.repositories.tasks.listByPlanningMonth(this.userId, month),
    ]);
    return { goals, importantDates, tasks };
  }

  async createGoal(month: YearMonth, text: string): Promise<MonthlyGoal> {
    assertYearMonth(month);
    const error = validateGoalText(text);
    if (error) throw new Error(error);
    const goal = this.factory.monthlyGoal({ userId: this.userId, month, text: text.trim(), completed: false });
    await this.repositories.monthlyGoals.save(goal);
    return await this.repositories.monthlyGoals.getById(goal.id) ?? goal;
  }

  async updateGoal(id: EntityId, changes: Partial<Pick<MonthlyGoal, "text" | "completed">>): Promise<MonthlyGoal> {
    const current = await this.getOwnedGoal(id);
    const text = changes.text === undefined ? current.text : changes.text.trim();
    const error = validateGoalText(text);
    if (error) throw new Error(error);
    const updated = { ...current, ...changes, text, updatedAt: this.clock.now() };
    await this.repositories.monthlyGoals.save(updated);
    return await this.repositories.monthlyGoals.getById(updated.id) ?? updated;
  }

  async deleteGoal(id: EntityId): Promise<void> {
    await this.getOwnedGoal(id);
    await this.repositories.monthlyGoals.delete(id);
  }

  async createImportantDate(month: YearMonth, values: ImportantDateFormValues): Promise<ImportantDate> {
    assertYearMonth(month);
    const errors = validateImportantDate(values, month);
    if (hasErrors(errors)) throw new Error(Object.values(errors)[0]);
    const importantDate = this.factory.importantDate({ userId: this.userId, title: values.title.trim(), date: values.date, priority: values.priority });
    await this.repositories.importantDates.save(importantDate);
    return await this.repositories.importantDates.getById(importantDate.id) ?? importantDate;
  }

  async updateImportantDate(id: EntityId, month: YearMonth, values: ImportantDateFormValues): Promise<ImportantDate> {
    const current = await this.getOwnedImportantDate(id);
    const errors = validateImportantDate(values, month);
    if (hasErrors(errors)) throw new Error(Object.values(errors)[0]);
    const updated = { ...current, title: values.title.trim(), date: values.date, priority: values.priority, updatedAt: this.clock.now() };
    await this.repositories.importantDates.save(updated);
    return await this.repositories.importantDates.getById(updated.id) ?? updated;
  }

  async deleteImportantDate(id: EntityId): Promise<void> {
    await this.getOwnedImportantDate(id);
    await this.repositories.importantDates.delete(id);
  }

  async createTask(month: YearMonth, values: TaskFormValues): Promise<Task> {
    assertYearMonth(month);
    const errors = validateTask(values, month);
    if (hasErrors(errors)) throw new Error(Object.values(errors)[0]);
    const task = this.factory.task({ userId: this.userId, title: values.title.trim(), description: values.description.trim(), dueDate: values.dueDate, status: values.status, priority: values.priority, weekStartDate: values.weekStartDate });
    await this.repositories.tasks.save(task);
    return await this.repositories.tasks.getById(task.id) ?? task;
  }

  async updateTask(id: EntityId, month: YearMonth, values: TaskFormValues): Promise<Task> {
    const current = await this.getOwnedTask(id);
    const errors = validateTask(values, month);
    if (hasErrors(errors)) throw new Error(Object.values(errors)[0]);
    const updated = { ...current, title: values.title.trim(), description: values.description.trim(), dueDate: values.dueDate, status: values.status, priority: values.priority, weekStartDate: values.weekStartDate, updatedAt: this.clock.now() };
    await this.repositories.tasks.save(updated);
    return await this.repositories.tasks.getById(updated.id) ?? updated;
  }

  async updateTaskStatus(id: EntityId, status: TaskStatus): Promise<Task> {
    if (!isTaskStatus(status)) throw new Error("Estado da tarefa inválido.");
    const current = await this.getOwnedTask(id);
    const updated = { ...current, status, updatedAt: this.clock.now() };
    await this.repositories.tasks.save(updated);
    return await this.repositories.tasks.getById(updated.id) ?? updated;
  }

  async deleteTask(id: EntityId): Promise<void> {
    await this.getOwnedTask(id);
    await this.repositories.tasks.delete(id);
  }

  private async getOwnedGoal(id: EntityId): Promise<MonthlyGoal> {
    const item = await this.repositories.monthlyGoals.getById(id);
    if (!item || item.userId !== this.userId) throw new Error("Meta não encontrada para o usuário atual.");
    return item;
  }
  private async getOwnedImportantDate(id: EntityId): Promise<ImportantDate> {
    const item = await this.repositories.importantDates.getById(id);
    if (!item || item.userId !== this.userId) throw new Error("Data importante não encontrada para o usuário atual.");
    return item;
  }
  private async getOwnedTask(id: EntityId): Promise<Task> {
    const item = await this.repositories.tasks.getById(id);
    if (!item || item.userId !== this.userId) throw new Error("Tarefa não encontrada para o usuário atual.");
    return item;
  }
}
