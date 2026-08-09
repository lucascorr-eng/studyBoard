import { create } from "zustand";
import type { PreferencesInput, PreferencesOperations } from "@/application/services/PreferencesService";
import type { UserPreferences } from "@/domain/entities";
import { preferencesService } from "@/services/preferencesService";
import { isStaleApplicationRequest } from "@/services/applicationServices";

interface PreferencesStore { preferences: UserPreferences | null; status: "IDLE" | "LOADING" | "READY" | "SAVING" | "ERROR"; error: string | null; initialized: boolean; initialize(): Promise<void>; save(input: PreferencesInput): Promise<boolean>; retry(): Promise<void> }
const errorMessage = (error: unknown) => error instanceof Error ? error.message : "Não foi possível salvar as preferências.";
export const createPreferencesStore = (service: PreferencesOperations) => create<PreferencesStore>((set, get) => ({
  preferences: null, status: "IDLE", error: null, initialized: false,
  initialize: async () => {
    if (get().initialized || get().status === "LOADING") return;
    set({ status: "LOADING", error: null });
    try { const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; const preferences = await service.load(timeZone); set({ preferences, status: "READY", initialized: true }); }
    catch (error) { if (!isStaleApplicationRequest(error)) set({ status: "ERROR", error: errorMessage(error) }); }
  },
  save: async (input) => {
    if (get().status === "SAVING") return false;
    set({ status: "SAVING", error: null });
    try { const preferences = await service.save(input); set({ preferences, status: "READY", initialized: true }); return true; }
    catch (error) { if (!isStaleApplicationRequest(error)) set({ status: "ERROR", error: errorMessage(error) }); return false; }
  },
  retry: async () => { set({ initialized: false }); await get().initialize(); },
}));
export const usePreferencesStore = createPreferencesStore(preferencesService);
