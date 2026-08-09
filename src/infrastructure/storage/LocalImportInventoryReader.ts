import { isDailyChecklistItem, isFocusSession, isImportantDate, isMonthlyGoal, isTask, isUserPreferences, type DailyChecklistItem, type FocusSession, type ImportantDate, type MonthlyGoal, type Task, type UserPreferences } from "@/domain/entities";
import type { StorageDriver } from "./StorageDriver";
import { STORAGE_KEYS } from "./storageKeys";
import type { ImportCollection, ImportEntity, ImportInventoryEntry, LocalImportInventory } from "@/application/import/types";

type Guard = (value: unknown) => boolean;
const sources: Array<{ key: string; collection: ImportCollection; guard: Guard; normalize?: (value: unknown) => unknown }> = [
  { key: STORAGE_KEYS.userPreferences, collection: "user-preferences", guard: isUserPreferences, normalize: (value) => {
    if (!value || typeof value !== "object") return value; const current = value as Partial<UserPreferences>; const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    return { ...current, displayName: current.displayName ?? "Estudante", pomodoroLongBreakMinutes: current.pomodoroLongBreakMinutes ?? 15, pomodoroLongBreakEvery: current.pomodoroLongBreakEvery ?? 4, timeZone: current.timeZone ?? timeZone };
  } },
  { key: STORAGE_KEYS.monthlyGoals, collection: "monthly-goals", guard: isMonthlyGoal },
  { key: STORAGE_KEYS.importantDates, collection: "important-dates", guard: isImportantDate },
  { key: STORAGE_KEYS.tasks, collection: "tasks", guard: isTask },
  { key: STORAGE_KEYS.dailyChecklist, collection: "daily-checklist", guard: isDailyChecklistItem },
  { key: STORAGE_KEYS.focusSessions, collection: "focus-sessions", guard: isFocusSession, normalize: (value) => {
    if (!value || typeof value !== "object" || "timeZone" in value) return value;
    return { ...value, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" };
  } },
];
const counts = (): LocalImportInventory["counts"] => ({ "user-preferences": 0, "monthly-goals": 0, "important-dates": 0, tasks: 0, "daily-checklist": 0, "focus-sessions": 0 });

function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")} ]`;
  if (value && typeof value === "object") return `{${Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => `${JSON.stringify(key)}:${stable(item)}`).join(",")}}`;
  return JSON.stringify(value);
}
async function digest(value: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(stable(value));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (item) => item.toString(16).padStart(2, "0")).join("");
}
function sourceId(collection: ImportCollection, entity: ImportEntity): string { return collection === "user-preferences" ? "singleton" : String((entity as { id: string }).id); }
function period(collection: ImportCollection, entity: ImportEntity): string | null {
  if (collection === "user-preferences") return null;
  if (collection === "monthly-goals") return (entity as MonthlyGoal).month;
  if (collection === "important-dates") return (entity as ImportantDate).date;
  if (collection === "tasks") return (entity as Task).dueDate;
  if (collection === "daily-checklist") return (entity as DailyChecklistItem).date;
  return (entity as FocusSession).startedAt;
}

/** Reads raw browser storage only. It never invokes migration or writes an envelope. */
export class LocalImportInventoryReader {
  constructor(private readonly driver: StorageDriver) {}
  async read(): Promise<LocalImportInventory> {
    const entries: ImportInventoryEntry[] = [];
    const invalid: LocalImportInventory["invalid"] = [];
    const result: LocalImportInventory = { hash: "", entries, counts: counts(), invalid, unknownKeys: [], periods: {} };
    const keys = await this.driver.listKeys?.() ?? sources.map((source) => source.key);
    result.unknownKeys = keys.filter((key) => key.startsWith("study-board") && !sources.some((source) => source.key === key) && key !== "study-board:tasks" && !key.includes("focus-timer-snapshot"));
    for (const source of sources) {
      const raw = await this.driver.getItem(source.key);
      if (!raw) continue;
      let parsed: unknown;
      try { parsed = JSON.parse(raw); } catch { invalid.push({ key: source.key, reason: "JSON inválido", count: 1 }); continue; }
      const envelope = parsed as { schemaVersion?: unknown; records?: unknown };
      if (!Array.isArray(envelope.records)) { invalid.push({ key: source.key, reason: "Envelope incompatível", count: 1 }); continue; }
      let invalidCount = 0;
      for (const rawCandidate of envelope.records) {
        const candidate = source.normalize ? source.normalize(rawCandidate) : rawCandidate;
        if (!source.guard(candidate)) { invalidCount += 1; continue; }
        const entity = candidate as ImportEntity;
        const fingerprint = await digest(entity);
        entries.push({ collection: source.collection, sourceId: sourceId(source.collection, entity), fingerprint, entity });
        result.counts[source.collection] += 1;
        const value = period(source.collection, entity);
        if (value) {
          const current = result.periods[source.collection];
          result.periods[source.collection] = current ? { from: value < current.from ? value : current.from, to: value > current.to ? value : current.to } : { from: value, to: value };
        }
      }
      if (invalidCount) invalid.push({ key: source.key, reason: "Registros incompatíveis", count: invalidCount });
    }
    const duplicates = new Set<string>();
    for (const entry of entries) { const key = `${entry.collection}:${entry.sourceId}`; if (duplicates.has(key)) invalid.push({ key, reason: "ID local duplicado", count: 1 }); else duplicates.add(key); }
    if (invalid.some((issue) => issue.reason === "ID local duplicado")) {
      const seen = new Set<string>();
      result.entries = entries.filter((entry) => { const key = `${entry.collection}:${entry.sourceId}`; if (seen.has(key)) return false; seen.add(key); return true; });
    }
    result.hash = await digest(result.entries.map(({ collection, sourceId, fingerprint }) => ({ collection, sourceId, fingerprint })));
    return result;
  }
}
