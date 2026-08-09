import { describe, expect, it, vi } from "vitest";
import type { Repositories } from "@/application/repositories";
import type { Task } from "@/domain/entities";
import type { EntityId, ISODate, ISODateTime } from "@/domain/types";
import { MemoryStorageDriver } from "@/infrastructure/storage/MemoryStorageDriver";
import { OfflineCoordinator, type PendingOperation, type SyncRpcGateway } from "@/infrastructure/sync/OfflineCoordinator";
import { createSynchronizedRepositories } from "./SynchronizedRepositories";

const id = "11111111-1111-4111-8111-111111111111" as EntityId;
const userId = "22222222-2222-4222-8222-222222222222" as EntityId;
const timestamp = "2026-08-09T12:00:00.000Z" as ISODateTime;
const task: Task = { id, userId, title: "Base", dueDate: "2026-08-09" as ISODate, weekStartDate: "2026-08-03" as ISODate, status: "PENDING", priority: "MEDIUM", createdAt: timestamp, updatedAt: timestamp };

describe("createSynchronizedRepositories", () => {
  it("envia mutações somente à RPC, incluindo base e payload, sem chamar save/delete remoto", async () => {
    const remoteSave = vi.fn();
    const remoteDelete = vi.fn();
    const remote = {
      users: {},
      userPreferences: {}, monthlyGoals: {}, importantDates: {}, dailyChecklist: {}, focusSessions: {},
      tasks: { getById: vi.fn(async () => task), save: remoteSave, delete: remoteDelete },
    } as unknown as Repositories;
    const sent: PendingOperation[] = [];
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation: PendingOperation) => {
      sent.push(operation);
      return { status: "APPLIED" as const, operationId: operation.id, record: operation.payload };
    }) };
    const offline = new OfflineCoordinator(new MemoryStorageDriver(), userId, gateway);
    const repositories = createSynchronizedRepositories(remote, offline);
    await repositories.tasks.getById(id);
    const updated = { ...task, title: "Local" };

    await repositories.tasks.save(updated);
    await repositories.tasks.delete(id);

    expect(remoteSave).not.toHaveBeenCalled();
    expect(remoteDelete).not.toHaveBeenCalled();
    expect(sent).toEqual([
      expect.objectContaining({ entityType: "tasks", action: "update", entityId: id, baseUpdatedAt: timestamp, base: task, payload: updated }),
      expect.objectContaining({ entityType: "tasks", action: "delete", entityId: id, baseUpdatedAt: timestamp, base: updated, payload: null }),
    ]);
  });
});
