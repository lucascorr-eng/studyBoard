import type { DailyChecklistItem, FocusSession, ImportantDate, MonthlyGoal, Task, UserPreferences } from "@/domain/entities";

export type ImportCollection = "user-preferences" | "monthly-goals" | "important-dates" | "tasks" | "daily-checklist" | "focus-sessions";
export type ImportStatus = "NOT_STARTED" | "PLANNED" | "IMPORTING" | "COMPLETED" | "PARTIALLY_FAILED" | "SOURCE_CHANGED";
export type ImportRecordStatus = "PENDING" | "IMPORTED" | "DUPLICATE" | "INVALID" | "COLLISION" | "FAILED";
export type ImportEntity = UserPreferences | MonthlyGoal | ImportantDate | Task | DailyChecklistItem | FocusSession;

export interface InventoryIssue { key: string; reason: string; count: number; }
export interface ImportInventoryEntry { collection: ImportCollection; sourceId: string; fingerprint: string; entity: ImportEntity; }
export interface LocalImportInventory {
  hash: string;
  entries: ImportInventoryEntry[];
  counts: Record<ImportCollection, number>;
  invalid: InventoryIssue[];
  unknownKeys: string[];
  periods: Partial<Record<ImportCollection, { from: string; to: string }>>;
}

export interface LocalImportPlan {
  version: 1;
  userId: string;
  inventoryHash: string;
  status: ImportStatus;
  entries: Array<ImportInventoryEntry & { targetId: string; status: ImportRecordStatus; error?: string }>;
  createdAt: string;
  updatedAt: string;
}

export interface ImportBatchResult { sourceId: string; collection: ImportCollection; status: "IMPORTED" | "DUPLICATE" | "COLLISION" | "FAILED"; message?: string; }
