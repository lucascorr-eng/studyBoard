import type { SupabaseClient } from "@supabase/supabase-js";
import type { PendingOperation, SyncRpcGateway, SyncRpcResult } from "./OfflineCoordinator";
import { mapChecklistItem, mapFocusSession, mapImportantDate, mapMonthlyGoal, mapTask, mapUserPreferences } from "@/infrastructure/repositories/SupabaseRepositories";

type Row = Record<string, unknown>;
const mapRecord = (entityType: PendingOperation["entityType"], value: unknown) => {
  if (!value || typeof value !== "object") return value;
  const row = value as Row;
  if (!("updated_at" in row || "user_id" in row)) return value;
  if (entityType === "monthly-goals") return mapMonthlyGoal(row);
  if (entityType === "important-dates") return mapImportantDate(row);
  if (entityType === "tasks") return mapTask(row);
  if (entityType === "daily-checklist") return mapChecklistItem(row);
  if (entityType === "focus-sessions") return mapFocusSession(row);
  return mapUserPreferences(row);
};
const normalize = (entityType: PendingOperation["entityType"], result: SyncRpcResult): SyncRpcResult => ({
  ...result,
  record: mapRecord(entityType, result.record),
  remote: mapRecord(entityType, result.remote),
  original: result.original ? normalize(entityType, result.original) : undefined,
});

export class SyncIdentityChangedError extends Error { constructor() { super("A identidade autenticada mudou durante a sincronização."); } }
export class SupabaseSyncRpcGateway implements SyncRpcGateway {
  constructor(private readonly client: SupabaseClient, private readonly userId: string) {}
  private async assertIdentity() { const { data, error } = await this.client.auth.getUser(); if (error || data.user?.id !== this.userId) throw new SyncIdentityChangedError(); }
  async apply(operation: PendingOperation): Promise<SyncRpcResult> {
    if (operation.userId !== this.userId) throw new SyncIdentityChangedError();
    await this.assertIdentity();
    const { data, error } = await this.client.rpc("apply_sync_operation", { p_operation_id: operation.id, p_entity_type: operation.entityType, p_action: operation.action, p_entity_id: operation.entityId, p_base_updated_at: operation.baseUpdatedAt, p_base: operation.base, p_payload: operation.payload });
    if (error) throw new Error("Não foi possível sincronizar a operação.");
    await this.assertIdentity();
    const result = data as Partial<SyncRpcResult> | null;
    if (!result || !["APPLIED","DUPLICATE","CONFLICT","REMOTE_DELETED"].includes(String(result.status)) || result.operationId !== operation.id) throw new Error("Resposta de sincronização inválida.");
    return normalize(operation.entityType, result as SyncRpcResult);
  }
}
