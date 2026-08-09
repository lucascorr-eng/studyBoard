import { describe, expect, it } from "vitest";
import { FocusSnapshotStorage } from "./FocusSnapshotStorage";
import { MemoryStorageDriver } from "./MemoryStorageDriver";
import { STORAGE_KEYS } from "./storageKeys";

const snapshot = { completionId: "one", mode: "STOPWATCH" as const, phase: "FOCUS" as const, cycle: 1, status: "RUNNING" as const, startedAt: "2026-08-09T10:00:00.000Z", phaseStartedAt: "2026-08-09T10:00:00.000Z", pausedAt: null, pausedSeconds: 0, timeZone: "America/Sao_Paulo", config: { workSeconds: 1500, shortBreakSeconds: 300, longBreakSeconds: 900, longBreakEvery: 4 } };
describe("FocusSnapshotStorage", () => {
  it("restaura snapshot válido", async () => { const driver = new MemoryStorageDriver(); const storage = new FocusSnapshotStorage(driver); await storage.save(snapshot); expect(await storage.load()).toEqual(snapshot); });
  it("descarta snapshot incompatível", async () => { const driver = new MemoryStorageDriver(); await driver.setItem(STORAGE_KEYS.focusTimerSnapshot, JSON.stringify({ schemaVersion: 1, snapshot: { ...snapshot, timeZone: "invalid" } })); const storage = new FocusSnapshotStorage(driver); expect(await storage.load()).toBeNull(); expect(await driver.getItem(STORAGE_KEYS.focusTimerSnapshot)).toBeNull(); });
  it("isola o snapshot autenticado sem ler ou alterar a chave local anterior", async () => {
    const driver = new MemoryStorageDriver();
    const legacy = JSON.stringify({ schemaVersion: 1, snapshot: { ...snapshot, completionId: "local" } });
    await driver.setItem(STORAGE_KEYS.focusTimerSnapshot, legacy);
    const storage = new FocusSnapshotStorage(driver, "study-board:auth:user-a:focus-timer-snapshot");
    expect(await storage.load()).toBeNull();
    await storage.save(snapshot);
    expect(await storage.load()).toEqual(snapshot);
    expect(await driver.getItem(STORAGE_KEYS.focusTimerSnapshot)).toBe(legacy);
  });
});
