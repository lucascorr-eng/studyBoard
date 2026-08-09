import type { StorageDriver } from "@/infrastructure/storage/StorageDriver";

export type SyncStatus = "ONLINE" | "SYNCING" | "OFFLINE" | "ERROR";
export type SyncEntityType = "monthly-goals" | "important-dates" | "tasks" | "daily-checklist" | "focus-sessions" | "user-preferences";
export type SyncAction = "create" | "update" | "delete";
export type SyncRpcStatus = "APPLIED" | "DUPLICATE" | "CONFLICT" | "REMOTE_DELETED";
export interface SyncRpcResult { status: SyncRpcStatus; operationId: string; entityType?: SyncEntityType; entityId?: string; record?: unknown; base?: unknown; local?: unknown; remote?: unknown; original?: SyncRpcResult }
export interface PendingOperation { id: string; userId: string; entityType: SyncEntityType; action: SyncAction; entityId: string; baseUpdatedAt: string | null; base: unknown; payload: unknown; attempts: number; nextRetryAt: number }
export interface SyncConflict { operationId: string; status: "CONFLICT" | "REMOTE_DELETED"; entityType: SyncEntityType; entityId: string; action: SyncAction; base: unknown; local: unknown; remote: unknown }
export interface SyncRpcGateway { apply(operation: PendingOperation): Promise<SyncRpcResult> }
type State = { version: 2; queries: Record<string, unknown>; queue: PendingOperation[]; conflicts: SyncConflict[] };
type OperationDraft = Omit<PendingOperation, "id" | "userId" | "attempts" | "nextRetryAt">;

export class OfflineCoordinator {
  private state: State = { version: 2, queries: {}, queue: [], conflicts: [] };
  private readonly ready: Promise<void>;
  private active = true;
  private readonly listeners = new Set<() => void>();
  status: SyncStatus = "ONLINE";
  constructor(private readonly driver: StorageDriver, readonly userId: string, private readonly gateway: SyncRpcGateway, private readonly onStatus?: (status: SyncStatus) => void, private readonly now: () => number = Date.now) { this.ready = this.load(); }
  private get key() { return `study-board:auth:${this.userId}:offline-v2`; }
  private async load() { try { const raw = await this.driver.getItem(this.key); if (!raw) return; const parsed = JSON.parse(raw) as State; if (parsed?.version === 2 && parsed.queries && Array.isArray(parsed.queue) && Array.isArray(parsed.conflicts) && parsed.queue.every((item) => item.userId === this.userId)) this.state = parsed; else throw new Error("Estado offline incompatível."); } catch { this.setStatus("ERROR"); } }
  private async persist() { if (!await this.driver.setItem(this.key, JSON.stringify(this.state))) throw new Error("Não foi possível salvar os dados offline."); this.notify(); }
  private notify() { if (this.active) this.listeners.forEach((listener) => listener()); }
  private setStatus(status: SyncStatus) { if (!this.active) return; this.status = status; this.onStatus?.(status); }
  subscribe(listener: () => void) { this.listeners.add(listener); void this.ready.then(() => { if (this.active) listener(); }); return () => { this.listeners.delete(listener); }; }
  deactivate() { this.active = false; this.listeners.clear(); }
  async cached<T>(key: string): Promise<T | null> { await this.ready; return (this.state.queries[key] as T | undefined) ?? null; }
  async cache(key: string, value: unknown) { await this.ready; this.state.queries[key] = value; await this.persist(); }
  async pending() { await this.ready; return this.state.queue.map((item) => ({ ...item })); }
  async conflicts() { await this.ready; return this.state.conflicts.map((item) => ({ ...item, action: item.action ?? this.state.queue.find((operation) => operation.id === item.operationId)?.action ?? "update" })); }
  async discard() { await this.ready; this.state.queue = []; this.state.conflicts = []; await this.persist(); }

  async submit(draft: OperationDraft): Promise<SyncRpcResult | null> {
    await this.ready;
    const operation: PendingOperation = { ...draft, id: crypto.randomUUID(), userId: this.userId, attempts: 0, nextRetryAt: this.now() };
    // Persist before the first request. If the server commits and the response is
    // lost (or the identity changes), the exact same operationId remains replayable.
    await this.store(operation);
    try { const result = await this.gateway.apply(operation); await this.accept(operation, result); return result; }
    catch { this.setStatus("OFFLINE"); return null; }
  }

  private async store(operation: PendingOperation) { if (operation.userId !== this.userId) throw new Error("Operação pertence a outra identidade."); if (!this.state.queue.some((item) => item.id === operation.id)) this.state.queue.push(operation); await this.persist(); }
  private async accept(operation: PendingOperation, result: SyncRpcResult) {
    if (!this.active || operation.userId !== this.userId) return;
    const source = result.status === "DUPLICATE" ? result.original ?? result : result;
    if (source.status === "APPLIED" || (result.status === "DUPLICATE" && !result.original)) { this.updateCachedEntity(operation.entityType, operation.entityId, operation.action === "delete" ? null : source.record ?? operation.payload); this.state.queue = this.state.queue.filter((item) => item.id !== operation.id); this.state.conflicts = this.state.conflicts.filter((item) => item.operationId !== operation.id); await this.persist(); if (!this.state.queue.length) this.setStatus("ONLINE"); return; }
    const conflict: SyncConflict = { operationId: operation.id, status: source.status === "REMOTE_DELETED" ? "REMOTE_DELETED" : "CONFLICT", entityType: operation.entityType, entityId: operation.entityId, action: operation.action, base: source.base ?? operation.base, local: source.local ?? operation.payload, remote: source.remote ?? null };
    if (!this.state.queue.some((item) => item.id === operation.id)) this.state.queue.push(operation);
    this.state.conflicts = [...this.state.conflicts.filter((item) => item.operationId !== operation.id), conflict];
    await this.persist(); this.setStatus("ERROR");
  }

  private findConflict(operationId: string) {
    const conflict = this.state.conflicts.find((item) => item.operationId === operationId);
    const operation = this.state.queue.find((item) => item.id === operationId);
    if (!this.active || !conflict || !operation || operation.userId !== this.userId) throw new Error("Este conflito não está mais disponível para esta conta.");
    return { conflict, operation };
  }

  private updatedAt(value: unknown): string | null {
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    const timestamp = record.updatedAt ?? record.updated_at;
    return typeof timestamp === "string" ? timestamp : null;
  }

  private entityId(value: unknown): string | null {
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    const id = record.id ?? record.userId ?? record.user_id;
    return typeof id === "string" ? id : null;
  }

  private updateCachedEntity(entityType: SyncEntityType, entityId: string, value: unknown) {
    const repository = { "monthly-goals": "monthlyGoals", "important-dates": "importantDates", tasks: "tasks", "daily-checklist": "dailyChecklist", "focus-sessions": "focusSessions", "user-preferences": "userPreferences" }[entityType];
    for (const [key, cached] of Object.entries(this.state.queries)) {
      if (!key.startsWith(`${repository}:`)) continue;
      if (Array.isArray(cached)) {
        const hasEntity = cached.some((item) => this.entityId(item) === entityId);
        if (hasEntity) this.state.queries[key] = value === null ? cached.filter((item) => this.entityId(item) !== entityId) : cached.map((item) => this.entityId(item) === entityId ? value : item);
      } else if (this.entityId(cached) === entityId || key.includes(JSON.stringify([entityId]))) {
        this.state.queries[key] = value;
      }
    }
  }

  async keepRemote(operationId: string) {
    await this.ready;
    const { conflict } = this.findConflict(operationId);
    this.updateCachedEntity(conflict.entityType, conflict.entityId, conflict.remote);
    this.state.queue = this.state.queue.filter((item) => item.id !== operationId);
    this.state.conflicts = this.state.conflicts.filter((item) => item.operationId !== operationId);
    await this.persist();
    await this.flush();
  }

  private async replaceConflict(operationId: string, draft: OperationDraft): Promise<string> {
    const { operation } = this.findConflict(operationId);
    const replacement: PendingOperation = { ...draft, id: crypto.randomUUID(), userId: this.userId, attempts: 0, nextRetryAt: this.now() };
    const index = this.state.queue.findIndex((item) => item.id === operation.id);
    this.state.queue.splice(index, 1, replacement);
    this.state.conflicts = this.state.conflicts.filter((item) => item.operationId !== operationId);
    await this.persist();
    await this.flush();
    return replacement.id;
  }

  async applyLocal(operationId: string) {
    await this.ready;
    const { conflict, operation } = this.findConflict(operationId);
    if (conflict.status !== "CONFLICT" || !conflict.remote) throw new Error("A versão remota necessária não está disponível.");
    return this.replaceConflict(operationId, { entityType: operation.entityType, entityId: operation.entityId, action: operation.action === "create" ? "update" : operation.action, baseUpdatedAt: this.updatedAt(conflict.remote), base: conflict.remote, payload: conflict.local });
  }

  async recreate(operationId: string) {
    await this.ready;
    const { conflict, operation } = this.findConflict(operationId);
    if (conflict.status !== "REMOTE_DELETED" || operation.action === "delete" || operation.entityType === "user-preferences" || !conflict.local || typeof conflict.local !== "object") throw new Error("Esta alteração não pode ser recriada como um novo registro.");
    const entityId = crypto.randomUUID();
    return this.replaceConflict(operationId, { entityType: operation.entityType, entityId, action: "create", baseUpdatedAt: null, base: null, payload: { ...(conflict.local as Record<string, unknown>), id: entityId } });
  }

  async flush() {
    await this.ready; if (!this.active) return; if (!this.state.queue.length) return this.setStatus("ONLINE"); this.setStatus("SYNCING");
    for (const operation of [...this.state.queue]) {
      if (!this.active || operation.userId !== this.userId) return;
      if (this.state.conflicts.some((item) => item.operationId === operation.id)) return this.setStatus("ERROR");
      if (operation.nextRetryAt > this.now()) return this.setStatus("OFFLINE");
      try { const result = await this.gateway.apply(operation); if (!this.active) return; await this.accept(operation, result); const outcome = result.status === "DUPLICATE" ? result.original?.status : result.status; if (outcome === "CONFLICT" || outcome === "REMOTE_DELETED") return; }
      catch { operation.attempts += 1; operation.nextRetryAt = this.now() + Math.min(300000, 1000 * 2 ** operation.attempts); await this.persist(); this.setStatus(operation.attempts >= 6 ? "ERROR" : "OFFLINE"); return; }
    }
    this.setStatus("ONLINE");
  }
}
