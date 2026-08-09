import { describe, expect, it, vi } from "vitest";
import { MemoryStorageDriver } from "@/infrastructure/storage/MemoryStorageDriver";
import type { PendingOperation, SyncRpcGateway, SyncRpcResult } from "./OfflineCoordinator";
import { OfflineCoordinator } from "./OfflineCoordinator";

const entityId = "11111111-1111-4111-8111-111111111111";
const draft = (suffix = "one") => ({
  entityType: "tasks" as const,
  entityId,
  action: "update" as const,
  baseUpdatedAt: "2026-08-09T12:00:00.000Z",
  base: { id: entityId, title: "base" },
  payload: { id: entityId, title: suffix },
});
const result = (operation: PendingOperation, status: SyncRpcResult["status"] = "APPLIED"): SyncRpcResult => ({ status, operationId: operation.id });

describe("OfflineCoordinator RPC replay", () => {
  it("conclui APPLIED e DUPLICATE sem deixar efeitos repetíveis na fila", async () => {
    const storage = new MemoryStorageDriver();
    let online = false;
    const calls: PendingOperation[] = [];
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation) => {
      calls.push(operation);
      if (!online) throw new Error("network");
      return result(operation, "DUPLICATE");
    }) };
    const offline = new OfflineCoordinator(storage, "user-a", gateway);

    expect(await offline.submit(draft())).toBeNull();
    const [queued] = await offline.pending();
    online = true;
    await offline.flush();

    expect(calls).toHaveLength(2);
    expect(calls[1].id).toBe(queued.id);
    expect(await offline.pending()).toEqual([]);
    expect(offline.status).toBe("ONLINE");
  });

  it("recupera queda após commit usando o mesmo operationId", async () => {
    const storage = new MemoryStorageDriver();
    let appliedId: string | null = null;
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation) => {
      if (!appliedId) { appliedId = operation.id; throw new Error("response lost"); }
      expect(operation.id).toBe(appliedId);
      return result(operation, "DUPLICATE");
    }) };
    const first = new OfflineCoordinator(storage, "user-a", gateway);
    await first.submit(draft());

    const afterReload = new OfflineCoordinator(storage, "user-a", gateway);
    await afterReload.flush();

    expect(await afterReload.pending()).toEqual([]);
    expect(gateway.apply).toHaveBeenCalledTimes(2);
  });

  it.each(["CONFLICT", "REMOTE_DELETED"] as const)("preserva fila e versões em %s", async (status) => {
    const storage = new MemoryStorageDriver();
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation) => ({
      status,
      operationId: operation.id,
      base: { title: "base" },
      local: { title: "local" },
      remote: status === "CONFLICT" ? { title: "remote" } : null,
    })) };
    const offline = new OfflineCoordinator(storage, "user-a", gateway);

    await offline.submit(draft());

    expect(await offline.pending()).toHaveLength(1);
    expect(await offline.conflicts()).toEqual([expect.objectContaining({ status, base: { title: "base" }, local: { title: "local" }, remote: status === "CONFLICT" ? { title: "remote" } : null })]);
    expect(offline.status).toBe("ERROR");
  });

  it("mantém FIFO e interrompe no primeiro erro de rede", async () => {
    const storage = new MemoryStorageDriver();
    let online = false;
    const replayed: string[] = [];
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation) => {
      if (!online) throw new Error("offline");
      replayed.push((operation.payload as { title: string }).title);
      return result(operation);
    }) };
    const offline = new OfflineCoordinator(storage, "user-a", gateway);
    await offline.submit(draft("first"));
    await offline.submit(draft("second"));
    online = true;
    await offline.flush();

    expect(replayed).toEqual(["first", "second"]);
    expect(await offline.pending()).toEqual([]);
  });

  it("respeita backoff e retoma quando a rede volta", async () => {
    const storage = new MemoryStorageDriver();
    let time = 1_000;
    let online = false;
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation) => {
      if (!online) throw new Error("offline");
      return result(operation);
    }) };
    const offline = new OfflineCoordinator(storage, "user-a", gateway, undefined, () => time);
    await offline.submit(draft());
    await offline.flush();
    expect(gateway.apply).toHaveBeenCalledTimes(2);
    online = true;
    await offline.flush();
    expect(gateway.apply).toHaveBeenCalledTimes(2);
    time = 3_001;
    await offline.flush();
    expect(await offline.pending()).toEqual([]);
  });

  it("descarta resposta obsoleta sem perder a fila privada da identidade original", async () => {
    const storage = new MemoryStorageDriver();
    let release!: (value: SyncRpcResult) => void;
    const waiting = new Promise<SyncRpcResult>((resolve) => { release = resolve; });
    let sent!: PendingOperation;
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation) => { sent = operation; return waiting; }) };
    const accountA = new OfflineCoordinator(storage, "account-a", gateway);
    const request = accountA.submit(draft());
    await vi.waitFor(() => expect(sent).toBeDefined());
    accountA.deactivate();
    release(result(sent));
    await request;

    const accountB = new OfflineCoordinator(storage, "account-b", { apply: vi.fn() });
    expect(await accountB.pending()).toEqual([]);
    const resumedA = new OfflineCoordinator(storage, "account-a", { apply: vi.fn() });
    expect(await resumedA.pending()).toHaveLength(1);
  });

  it("mantém a fila no logout e nunca a executa por outra conta", async () => {
    const storage = new MemoryStorageDriver();
    const unavailable: SyncRpcGateway = { apply: vi.fn(async () => { throw new Error("offline"); }) };
    const accountA = new OfflineCoordinator(storage, "account-a", unavailable);
    await accountA.submit(draft());
    accountA.deactivate();

    const gatewayB: SyncRpcGateway = { apply: vi.fn() };
    const accountB = new OfflineCoordinator(storage, "account-b", gatewayB);
    await accountB.flush();

    expect(gatewayB.apply).not.toHaveBeenCalled();
    expect(await accountB.pending()).toEqual([]);
    expect(await new OfflineCoordinator(storage, "account-a", unavailable).pending()).toHaveLength(1);
  });
});

describe("OfflineCoordinator conflict resolution", () => {
  it("mantém a versão remota, atualiza o cache e descarta a intenção local", async () => {
    const storage = new MemoryStorageDriver();
    const remote = { id: entityId, title: "remote", updatedAt: "2026-08-09T13:00:00.000Z" };
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation: PendingOperation): Promise<SyncRpcResult> => ({ status: "CONFLICT", operationId: operation.id, base: operation.base, local: operation.payload, remote })) };
    const offline = new OfflineCoordinator(storage, "user-a", gateway);
    await offline.cache(`tasks:getById:${JSON.stringify([entityId])}`, draft().base);
    await offline.submit(draft());
    const [conflict] = await offline.conflicts();

    await offline.keepRemote(conflict.operationId);

    expect(await offline.pending()).toEqual([]);
    expect(await offline.conflicts()).toEqual([]);
    expect(await offline.cached(`tasks:getById:${JSON.stringify([entityId])}`)).toEqual(remote);
  });

  it.each(["update", "delete"] as const)("aplica decisão local de %s em nova operação baseada no remoto", async (action) => {
    const storage = new MemoryStorageDriver();
    const remote = { id: entityId, title: "remote", updatedAt: "2026-08-09T13:00:00.000Z" };
    const sent: PendingOperation[] = [];
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation: PendingOperation): Promise<SyncRpcResult> => {
      sent.push(operation);
      if (sent.length === 1) return { status: "CONFLICT", operationId: operation.id, base: operation.base, local: operation.payload, remote };
      return result(operation);
    }) };
    const offline = new OfflineCoordinator(storage, "user-a", gateway);
    await offline.submit({ ...draft(), action, payload: action === "delete" ? null : draft().payload });
    const [conflict] = await offline.conflicts();

    const replacementId = await offline.applyLocal(conflict.operationId);

    expect(replacementId).not.toBe(conflict.operationId);
    expect(sent[1]).toEqual(expect.objectContaining({ id: replacementId, action, base: remote, baseUpdatedAt: remote.updatedAt, payload: action === "delete" ? null : draft().payload }));
    expect(await offline.pending()).toEqual([]);
  });

  it("recria edição de registro removido com novos operationId e entityId", async () => {
    const storage = new MemoryStorageDriver();
    const sent: PendingOperation[] = [];
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation: PendingOperation): Promise<SyncRpcResult> => {
      sent.push(operation);
      if (sent.length === 1) return { status: "REMOTE_DELETED", operationId: operation.id, base: operation.base, local: operation.payload, remote: null };
      return result(operation);
    }) };
    const offline = new OfflineCoordinator(storage, "user-a", gateway);
    await offline.submit(draft());
    const [conflict] = await offline.conflicts();

    const replacementId = await offline.recreate(conflict.operationId);

    expect(replacementId).not.toBe(conflict.operationId);
    expect(sent[1].entityId).not.toBe(entityId);
    expect(sent[1]).toEqual(expect.objectContaining({ id: replacementId, action: "create", base: null, baseUpdatedAt: null, payload: expect.objectContaining({ id: sent[1].entityId, title: "one" }) }));
  });

  it("não duplica uma decisão repetida e preserva o novo operationId após perda de rede", async () => {
    const storage = new MemoryStorageDriver();
    let time = 0;
    let phase = 0;
    const sent: PendingOperation[] = [];
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation: PendingOperation): Promise<SyncRpcResult> => {
      sent.push(operation);
      phase += 1;
      if (phase === 1) return { status: "CONFLICT", operationId: operation.id, base: operation.base, local: operation.payload, remote: { id: entityId, title: "remote", updatedAt: "2026-08-09T13:00:00.000Z" } };
      if (phase === 2) throw new Error("response lost");
      return { status: "DUPLICATE", operationId: operation.id, original: result(operation) };
    }) };
    const offline = new OfflineCoordinator(storage, "user-a", gateway, undefined, () => time);
    await offline.submit(draft());
    const [conflict] = await offline.conflicts();
    const replacementId = await offline.applyLocal(conflict.operationId);
    await expect(offline.applyLocal(conflict.operationId)).rejects.toThrow();
    const [queued] = await offline.pending();
    expect(queued.id).toBe(replacementId);
    time = 2_001;
    await offline.flush();
    expect(sent[2].id).toBe(replacementId);
    expect(await offline.pending()).toEqual([]);
  });

  it("preserva FIFO entre múltiplos conflitos", async () => {
    const storage = new MemoryStorageDriver();
    let resolving = false;
    const applied: string[] = [];
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation: PendingOperation): Promise<SyncRpcResult> => {
      if (!resolving) return { status: "CONFLICT", operationId: operation.id, base: operation.base, local: operation.payload, remote: { id: entityId, title: "remote", updatedAt: "2026-08-09T13:00:00.000Z" } };
      applied.push((operation.payload as { title: string }).title);
      return result(operation);
    }) };
    const offline = new OfflineCoordinator(storage, "user-a", gateway);
    await offline.submit(draft("first"));
    await offline.submit(draft("second"));
    const [first, second] = await offline.conflicts();
    resolving = true;

    await offline.applyLocal(second.operationId);
    expect(applied).toEqual([]);
    await offline.keepRemote(first.operationId);
    expect(applied).toEqual(["second"]);
  });

  it("mantém conflito privado após logout para retomada somente pela mesma conta", async () => {
    const storage = new MemoryStorageDriver();
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation: PendingOperation): Promise<SyncRpcResult> => ({ status: "REMOTE_DELETED", operationId: operation.id, base: operation.base, local: operation.payload, remote: null })) };
    const accountA = new OfflineCoordinator(storage, "account-a", gateway);
    await accountA.submit(draft());
    accountA.deactivate();

    expect(await new OfflineCoordinator(storage, "account-b", gateway).conflicts()).toEqual([]);
    expect(await new OfflineCoordinator(storage, "account-a", gateway).conflicts()).toHaveLength(1);
  });
});
