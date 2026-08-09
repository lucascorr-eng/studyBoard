import type { Repositories } from "@/application/repositories";
import type { SyncEntityType } from "@/infrastructure/sync/OfflineCoordinator";
import { OfflineCoordinator } from "@/infrastructure/sync/OfflineCoordinator";

const queryKey = (repository: string, method: string, args: unknown[]) => `${repository}:${method}:${JSON.stringify(args)}`;
const transient = (error: unknown) => !(error instanceof Error) || !/autoriza|sessão|regras|já existe/i.test(error.message);
const entityTypes: Record<string, SyncEntityType> = { userPreferences: "user-preferences", monthlyGoals: "monthly-goals", importantDates: "important-dates", tasks: "tasks", dailyChecklist: "daily-checklist", focusSessions: "focus-sessions" };
export class SyncConflictPendingError extends Error { constructor() { super("Esta alteração possui um conflito pendente de resolução."); } }

export function createSynchronizedRepositories(remote: Repositories, offline: OfflineCoordinator): Repositories {
  const wrap = (repository: string, target: Record<string, (...args: never[]) => Promise<unknown>>) => new Proxy(target, { get(current, property) {
    const method = String(property); const value = current[method]; if (typeof value !== "function") return value;
    return async (...args: never[]) => {
      const cacheKey = queryKey(repository, method, args);
      const entityType = entityTypes[repository];
      const isSave = method === "save";
      const isDelete = method === "delete" || method === "deleteByUserId";
      if (entityType && (isSave || isDelete)) {
        const entity = isSave ? args[0] as unknown as Record<string, unknown> : null;
        const entityId = String(isSave ? (entityType === "user-preferences" ? entity?.userId : entity?.id) : args[0]);
        const lookupMethod = entityType === "user-preferences" ? "getByUserId" : "getById";
        const base = await offline.cached<Record<string, unknown>>(queryKey(repository, lookupMethod, [entityId]));
        const result = await offline.submit({ entityType, entityId, action: isDelete ? "delete" : base ? "update" : "create", baseUpdatedAt: typeof base?.updatedAt === "string" ? base.updatedAt : null, base, payload: entity });
        if (!result) { if (isSave && entity) await offline.cache(queryKey(repository, lookupMethod, [entityId]), entity); return undefined; }
        if (result.status === "CONFLICT" || result.status === "REMOTE_DELETED") throw new SyncConflictPendingError();
        return undefined;
      }
      try { const result = await value.apply(current, args); if (method.startsWith("list") || method.startsWith("get")) await offline.cache(cacheKey, result); return result; }
      catch (error) { if (transient(error) && (method.startsWith("list") || method.startsWith("get"))) { const cached = await offline.cached(cacheKey); if (cached !== null) return cached; } throw error; }
    };
  } }) as typeof target;
  return {
    users: remote.users,
    userPreferences: wrap("userPreferences", remote.userPreferences as never) as unknown as Repositories["userPreferences"],
    monthlyGoals: wrap("monthlyGoals", remote.monthlyGoals as never) as unknown as Repositories["monthlyGoals"],
    importantDates: wrap("importantDates", remote.importantDates as never) as unknown as Repositories["importantDates"],
    tasks: wrap("tasks", remote.tasks as never) as unknown as Repositories["tasks"],
    dailyChecklist: wrap("dailyChecklist", remote.dailyChecklist as never) as unknown as Repositories["dailyChecklist"],
    focusSessions: wrap("focusSessions", remote.focusSessions as never) as unknown as Repositories["focusSessions"],
  };
}
