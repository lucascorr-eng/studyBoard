import type { LocalImportInventory, LocalImportPlan } from "./types";
import { LocalImportInventoryReader } from "@/infrastructure/storage/LocalImportInventoryReader";
import { LocalImportPlanStorage } from "@/infrastructure/import/LocalImportPlanStorage";
import { SupabaseLocalImportGateway } from "@/infrastructure/import/SupabaseLocalImportGateway";

const BATCH_SIZE = 25;
const uuid = () => crypto.randomUUID();
export class LocalImportService {
  constructor(private readonly userId: string, private readonly reader: LocalImportInventoryReader, private readonly plans: LocalImportPlanStorage, private readonly remote: SupabaseLocalImportGateway, private readonly now: () => string = () => new Date().toISOString()) {}
  inventory(): Promise<LocalImportInventory> { return this.reader.read(); }
  async plan(inventory: LocalImportInventory): Promise<LocalImportPlan> {
    const previous = await this.plans.load();
    if (previous?.inventoryHash === inventory.hash && previous.status !== "SOURCE_CHANGED") return previous;
    const timestamp = this.now();
    const plan: LocalImportPlan = { version: 1, userId: this.userId, inventoryHash: inventory.hash, status: "PLANNED", createdAt: timestamp, updatedAt: timestamp, entries: inventory.entries.map((entry) => ({ ...entry, targetId: entry.collection === "user-preferences" ? this.userId : entry.sourceId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i) ? entry.sourceId : uuid(), status: "PENDING" })) };
    await this.plans.save(plan);
    return plan;
  }
  async execute(expectedInventoryHash: string): Promise<LocalImportPlan> {
    let plan = await this.plans.load();
    if (!plan || plan.inventoryHash !== expectedInventoryHash) throw new Error("O inventário confirmado não está disponível. Faça uma nova análise.");
    const fresh = await this.reader.read();
    if (fresh.hash !== plan.inventoryHash) {
      plan = { ...plan, status: "SOURCE_CHANGED", updatedAt: this.now() };
      await this.plans.save(plan);
      throw new Error("Os dados locais mudaram desde a confirmação. Faça um novo inventário e confirme novamente.");
    }
    plan = { ...plan, status: "IMPORTING", updatedAt: this.now() };
    await this.plans.save(plan);
    const pending = plan.entries.filter((entry) => entry.status === "PENDING" || entry.status === "FAILED");
    for (let index = 0; index < pending.length; index += BATCH_SIZE) {
      const batch = pending.slice(index, index + BATCH_SIZE);
      try {
        const results = await this.remote.importBatch(plan, batch);
        const lookup = new Map(results.map((result) => [`${result.collection}:${result.sourceId}`, result]));
        plan = { ...plan, entries: plan.entries.map((entry) => {
          const result = lookup.get(`${entry.collection}:${entry.sourceId}`);
          if (!result) return entry;
          return { ...entry, status: result.status === "IMPORTED" ? "IMPORTED" : result.status === "DUPLICATE" ? "DUPLICATE" : result.status === "COLLISION" ? "COLLISION" : "FAILED", error: result.message };
        }), updatedAt: this.now() };
        await this.plans.save(plan);
      } catch (error) {
        plan = { ...plan, status: "PARTIALLY_FAILED", updatedAt: this.now() };
        await this.plans.save(plan);
        await this.remote.finalize(plan.inventoryHash, "PARTIALLY_FAILED").catch(() => undefined);
        throw error;
      }
    }
    const failed = plan.entries.some((entry) => entry.status === "FAILED");
    plan = { ...plan, status: failed ? "PARTIALLY_FAILED" : "COMPLETED", updatedAt: this.now() };
    await this.plans.save(plan);
    await this.remote.finalize(plan.inventoryHash, failed ? "PARTIALLY_FAILED" : "COMPLETED");
    return plan;
  }
}
