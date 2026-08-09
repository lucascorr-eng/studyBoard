import type { Repositories } from "@/application/repositories";
import type { DailyChecklistItem } from "@/domain/entities";
import type { Clock, EntityFactory } from "@/domain/factories";
import { isISODate, type EntityId, type ISODate } from "@/domain/types";

export interface ChecklistOperations {
  loadDate(date: ISODate): Promise<DailyChecklistItem[]>;
  createItem(date: ISODate, text: string): Promise<DailyChecklistItem>;
  updateItemText(id: EntityId, text: string): Promise<DailyChecklistItem>;
  setItemCompleted(id: EntityId, completed: boolean): Promise<DailyChecklistItem>;
  deleteItem(id: EntityId): Promise<void>;
}

function assertDate(date: ISODate): void {
  if (!isISODate(date)) throw new Error("Data do checklist inválida.");
}

function normalizeText(text: string): string {
  const normalized = text.trim();
  if (!normalized) throw new Error("Informe o texto do item.");
  return normalized;
}

export class ChecklistService implements ChecklistOperations {
  constructor(
    private readonly repositories: Repositories,
    private readonly factory: EntityFactory,
    private readonly clock: Clock,
    private readonly userId: EntityId,
  ) {}

  async loadDate(date: ISODate): Promise<DailyChecklistItem[]> {
    assertDate(date);
    return this.repositories.dailyChecklist.listByDate(this.userId, date);
  }

  async createItem(date: ISODate, text: string): Promise<DailyChecklistItem> {
    assertDate(date);
    const item = this.factory.checklistItem({
      userId: this.userId,
      date,
      text: normalizeText(text),
      completed: false,
    });
    await this.repositories.dailyChecklist.save(item);
    return await this.repositories.dailyChecklist.getById(item.id) ?? item;
  }

  async updateItemText(id: EntityId, text: string): Promise<DailyChecklistItem> {
    const current = await this.getOwnedItem(id);
    const updated = { ...current, text: normalizeText(text), updatedAt: this.clock.now() };
    await this.repositories.dailyChecklist.save(updated);
    return await this.repositories.dailyChecklist.getById(updated.id) ?? updated;
  }

  async setItemCompleted(id: EntityId, completed: boolean): Promise<DailyChecklistItem> {
    const current = await this.getOwnedItem(id);
    const updated = { ...current, completed, updatedAt: this.clock.now() };
    await this.repositories.dailyChecklist.save(updated);
    return await this.repositories.dailyChecklist.getById(updated.id) ?? updated;
  }

  async deleteItem(id: EntityId): Promise<void> {
    await this.getOwnedItem(id);
    await this.repositories.dailyChecklist.delete(id);
  }

  private async getOwnedItem(id: EntityId): Promise<DailyChecklistItem> {
    const item = await this.repositories.dailyChecklist.getById(id);
    if (!item || item.userId !== this.userId) {
      throw new Error("Item do checklist não encontrado para o usuário atual.");
    }
    return item;
  }
}
