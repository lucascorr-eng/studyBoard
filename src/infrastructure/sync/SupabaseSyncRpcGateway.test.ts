import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PendingOperation } from "./OfflineCoordinator";
import { SupabaseSyncRpcGateway, SyncIdentityChangedError } from "./SupabaseSyncRpcGateway";

const operation: PendingOperation = {
  id: "11111111-1111-4111-8111-111111111111",
  userId: "22222222-2222-4222-8222-222222222222",
  entityType: "tasks",
  action: "update",
  entityId: "33333333-3333-4333-8333-333333333333",
  baseUpdatedAt: "2026-08-09T12:00:00.000Z",
  base: { title: "base" },
  payload: { title: "local" },
  attempts: 0,
  nextRetryAt: 0,
};

describe("SupabaseSyncRpcGateway", () => {
  it("mapeia o contrato completo para apply_sync_operation", async () => {
    const getUser = vi.fn(async () => ({ data: { user: { id: operation.userId } }, error: null }));
    const rpc = vi.fn(async () => ({ data: { status: "APPLIED", operationId: operation.id }, error: null }));
    const client = { auth: { getUser }, rpc } as unknown as SupabaseClient;

    const response = await new SupabaseSyncRpcGateway(client, operation.userId).apply(operation);

    expect(response.status).toBe("APPLIED");
    expect(rpc).toHaveBeenCalledWith("apply_sync_operation", {
      p_operation_id: operation.id,
      p_entity_type: operation.entityType,
      p_action: operation.action,
      p_entity_id: operation.entityId,
      p_base_updated_at: operation.baseUpdatedAt,
      p_base: operation.base,
      p_payload: operation.payload,
    });
    expect(getUser).toHaveBeenCalledTimes(2);
  });

  it("rejeita operação de outra conta antes de chamar a RPC", async () => {
    const rpc = vi.fn();
    const client = { auth: { getUser: vi.fn() }, rpc } as unknown as SupabaseClient;
    const gateway = new SupabaseSyncRpcGateway(client, "account-b");

    await expect(gateway.apply(operation)).rejects.toBeInstanceOf(SyncIdentityChangedError);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("rejeita resposta que chega depois da troca de conta", async () => {
    const getUser = vi.fn()
      .mockResolvedValueOnce({ data: { user: { id: operation.userId } }, error: null })
      .mockResolvedValueOnce({ data: { user: { id: "account-b" } }, error: null });
    const rpc = vi.fn(async () => ({ data: { status: "APPLIED", operationId: operation.id }, error: null }));
    const client = { auth: { getUser }, rpc } as unknown as SupabaseClient;

    await expect(new SupabaseSyncRpcGateway(client, operation.userId).apply(operation)).rejects.toBeInstanceOf(SyncIdentityChangedError);
  });

  it("normaliza a versão remota real para os campos do domínio", async () => {
    const getUser = vi.fn(async () => ({ data: { user: { id: operation.userId } }, error: null }));
    const rpc = vi.fn(async () => ({ data: { status: "CONFLICT", operationId: operation.id, remote: { id: operation.entityId, user_id: operation.userId, title: "Remota", description: null, due_date: "2026-08-10", status: "DOING", priority: "HIGH", week_start_date: "2026-08-09", created_at: "2026-08-09T10:00:00.000Z", updated_at: "2026-08-09T13:00:00.000Z" } }, error: null }));
    const client = { auth: { getUser }, rpc } as unknown as SupabaseClient;

    const response = await new SupabaseSyncRpcGateway(client, operation.userId).apply(operation);

    expect(response.remote).toEqual(expect.objectContaining({ userId: operation.userId, dueDate: "2026-08-10", weekStartDate: "2026-08-09", updatedAt: "2026-08-09T13:00:00.000Z" }));
  });
});
