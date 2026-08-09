import type { LocalImportPlan } from "@/application/import/types";
import type { StorageDriver } from "@/infrastructure/storage/StorageDriver";

export class LocalImportPlanStorage {
  constructor(private readonly driver: StorageDriver, private readonly userId: string) {}
  private get key() { return `study-board:auth:${this.userId}:local-import-plan`; }
  async load(): Promise<LocalImportPlan | null> {
    const raw = await this.driver.getItem(this.key);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as LocalImportPlan;
      return parsed?.version === 1 && parsed.userId === this.userId && typeof parsed.inventoryHash === "string" && Array.isArray(parsed.entries) ? parsed : null;
    } catch { return null; }
  }
  async save(plan: LocalImportPlan): Promise<void> {
    if (plan.userId !== this.userId) throw new Error("O plano não pertence à identidade autenticada.");
    if (!await this.driver.setItem(this.key, JSON.stringify(plan))) throw new Error("Não foi possível salvar o checkpoint da importação.");
  }
}
