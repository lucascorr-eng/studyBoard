import { describe, expect, it } from "vitest";
import { LocalImportService } from "./LocalImportService";
import { LocalImportInventoryReader } from "@/infrastructure/storage/LocalImportInventoryReader";
import { LocalImportPlanStorage } from "@/infrastructure/import/LocalImportPlanStorage";
import { MemoryStorageDriver } from "@/infrastructure/storage/MemoryStorageDriver";
import { STORAGE_KEYS } from "@/infrastructure/storage/storageKeys";

const userId = "11111111-1111-4111-8111-111111111111";
const task = { id: "22222222-2222-4222-8222-222222222222", userId, title: "Revisar", dueDate: "2026-08-20", status: "PENDING", priority: "HIGH", weekStartDate: "2026-08-16", createdAt: "2026-08-09T10:00:00.000Z", updatedAt: "2026-08-09T10:00:00.000Z" };

describe("LocalImportService", () => {
  it("interrompe a execução quando o snapshot local muda após o consentimento", async () => {
    const storage = new MemoryStorageDriver(); storage.seed(STORAGE_KEYS.tasks, JSON.stringify({ schemaVersion: 1, records: [task] }));
    const remote = { importBatch: async () => [], finalize: async () => undefined };
    const service = new LocalImportService(userId, new LocalImportInventoryReader(storage), new LocalImportPlanStorage(storage, userId), remote as never);
    const inventory = await service.inventory(); await service.plan(inventory);
    storage.seed(STORAGE_KEYS.tasks, JSON.stringify({ schemaVersion: 1, records: [{ ...task, title: "Mudou" }] }));
    await expect(service.execute(inventory.hash)).rejects.toThrow("mudaram desde a confirmação");
  });
});
