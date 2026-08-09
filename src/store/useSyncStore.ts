import { create } from "zustand";
import type { SyncStatus } from "@/infrastructure/sync/OfflineCoordinator";
export const useSyncStore = create<{ status: SyncStatus; setStatus(status: SyncStatus): void }> ((set) => ({ status: "ONLINE", setStatus: (status) => set({ status }) }));
