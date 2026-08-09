import type { AuthIdentity } from "@/application/auth/types";
import { ChecklistService, type ChecklistOperations } from "@/application/services/ChecklistService";
import { FocusService, type FocusOperations } from "@/application/services/FocusService";
import { PlanningService, type PlanningOperations } from "@/application/services/PlanningService";
import { PreferencesService, type PreferencesOperations } from "@/application/services/PreferencesService";
import { ReportService, type ReportOperations } from "@/application/services/ReportService";
import { browserIdGenerator, EntityFactory, systemClock } from "@/domain/factories";
import { createSupabaseRepositories } from "@/infrastructure/repositories/SupabaseRepositories";
import { createSynchronizedRepositories } from "@/infrastructure/repositories/SynchronizedRepositories";
import { OfflineCoordinator } from "@/infrastructure/sync/OfflineCoordinator";
import { SupabaseSyncRpcGateway } from "@/infrastructure/sync/SupabaseSyncRpcGateway";
import { useSyncStore } from "@/store/useSyncStore";
import { LocalImportService } from "@/application/import/LocalImportService";
import { LocalImportInventoryReader } from "@/infrastructure/storage/LocalImportInventoryReader";
import { LocalImportPlanStorage } from "@/infrastructure/import/LocalImportPlanStorage";
import { SupabaseLocalImportGateway } from "@/infrastructure/import/SupabaseLocalImportGateway";
import { FocusSnapshotStorage } from "@/infrastructure/storage/FocusSnapshotStorage";
import { LocalStorageDriver } from "@/infrastructure/storage/LocalStorageDriver";
import { createSupabaseBrowserClient } from "@/infrastructure/supabase/browser";

interface ApplicationServices {
  identityId: string;
  planning: PlanningOperations;
  checklist: ChecklistOperations;
  focus: FocusOperations;
  preferences: PreferencesOperations;
  report: ReportOperations;
  focusSnapshot: FocusSnapshotStorage;
  localImport: LocalImportService;
  offline: OfflineCoordinator;
}

let current: ApplicationServices | null = null;
let applicationEpoch = 0;

export class StaleApplicationRequestError extends Error {
  constructor() { super("A identidade autenticada mudou durante a operação."); }
}

export const isStaleApplicationRequest = (error: unknown): error is StaleApplicationRequestError => error instanceof StaleApplicationRequestError;

function guarded<T extends object>(service: T, epoch: number): T {
  return new Proxy(service, {
    get(target, property) {
      const value = Reflect.get(target, property, target);
      if (typeof value !== "function") return value;
      return (...args: unknown[]) => {
        const result = Reflect.apply(value, target, args);
        if (!(result instanceof Promise)) return result;
        return result.then((resolved) => {
          if (applicationEpoch !== epoch) throw new StaleApplicationRequestError();
          return resolved;
        }, (error) => {
          if (applicationEpoch !== epoch) throw new StaleApplicationRequestError();
          throw error;
        });
      };
    },
  });
}

export function configureApplicationServices(identity: AuthIdentity): boolean {
  if (current?.identityId === identity.id) return false;
  current?.offline.deactivate();
  applicationEpoch += 1;
  const epoch = applicationEpoch;
  const client = createSupabaseBrowserClient();
  const localStorage = new LocalStorageDriver();
  const remoteRepositories = createSupabaseRepositories(client, identity.id);
  const offline = new OfflineCoordinator(localStorage, identity.id, new SupabaseSyncRpcGateway(client, identity.id), (status) => useSyncStore.getState().setStatus(status));
  const repositories = createSynchronizedRepositories(remoteRepositories, offline);
  const factory = new EntityFactory(browserIdGenerator, systemClock);
  current = {
    identityId: identity.id,
    planning: guarded(new PlanningService(repositories, factory, systemClock, identity.id), epoch),
    checklist: guarded(new ChecklistService(repositories, factory, systemClock, identity.id), epoch),
    focus: guarded(new FocusService(repositories.focusSessions, factory, systemClock, identity.id), epoch),
    preferences: guarded(new PreferencesService(repositories.userPreferences, systemClock, identity.id, identity.displayName), epoch),
    report: guarded(new ReportService(repositories.focusSessions, identity.id), epoch),
    focusSnapshot: new FocusSnapshotStorage(localStorage, `study-board:auth:${identity.id}:focus-timer-snapshot`),
    localImport: guarded(new LocalImportService(identity.id, new LocalImportInventoryReader(localStorage), new LocalImportPlanStorage(localStorage, identity.id), new SupabaseLocalImportGateway(client)), epoch),
    offline,
  };
  return true;
}

export function getConfiguredIdentityId() { return current?.identityId ?? null; }
export function getPlanningService() { return requireServices().planning; }
export function getChecklistService() { return requireServices().checklist; }
export function getFocusService() { return requireServices().focus; }
export function getPreferencesService() { return requireServices().preferences; }
export function getReportService() { return requireServices().report; }
export function getFocusSnapshotStorage() { return requireServices().focusSnapshot; }
export function getLocalImportService() { return requireServices().localImport; }
export function getOfflineCoordinator() { return requireServices().offline; }
export async function retryOfflineSync() { await requireServices().offline.flush(); }
export async function discardActiveFocusSnapshot() { if (current) await current.focusSnapshot.clear(); }

function requireServices(): ApplicationServices {
  if (!current) throw new Error("A sessão autenticada ainda não foi preparada.");
  return current;
}
