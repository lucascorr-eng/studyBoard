import { describe, expect, it } from "vitest";
import { MemoryStorageDriver } from "./MemoryStorageDriver";
import { LocalImportInventoryReader } from "./LocalImportInventoryReader";
import { STORAGE_KEYS } from "./storageKeys";

const userId = "11111111-1111-4111-8111-111111111111";
const task = { id: "22222222-2222-4222-8222-222222222222", userId, title: "Revisar", dueDate: "2026-08-20", status: "PENDING", priority: "HIGH", weekStartDate: "2026-08-16", createdAt: "2026-08-09T10:00:00.000Z", updatedAt: "2026-08-09T10:00:00.000Z" };

describe("LocalImportInventoryReader", () => {
  it("lê a origem sem regravá-la e produz um hash estável", async () => {
    const storage = new MemoryStorageDriver();
    const raw = JSON.stringify({ schemaVersion: 1, records: [task] });
    storage.seed(STORAGE_KEYS.tasks, raw);
    const reader = new LocalImportInventoryReader(storage);
    const first = await reader.read(); const second = await reader.read();
    expect(first.counts.tasks).toBe(1);
    expect(first.hash).toBe(second.hash);
    expect(await storage.getItem(STORAGE_KEYS.tasks)).toBe(raw);
  });
  it("isola registros e envelopes inválidos sem impedir o inventário válido", async () => {
    const storage = new MemoryStorageDriver();
    storage.seed(STORAGE_KEYS.tasks, JSON.stringify({ schemaVersion: 1, records: [task, { id: "incompleto" }] }));
    storage.seed(STORAGE_KEYS.dailyChecklist, "{");
    const result = await new LocalImportInventoryReader(storage).read();
    expect(result.counts.tasks).toBe(1);
    expect(result.invalid.reduce((sum, issue) => sum + issue.count, 0)).toBe(2);
  });
});
