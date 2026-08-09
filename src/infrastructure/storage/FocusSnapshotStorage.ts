import { isIANATimeZone, type FocusMode } from "@/domain/entities";
import type { EntityId, ISODateTime } from "@/domain/types";
import type { FocusPhase } from "@/domain/focusTimer";
import type { StorageDriver } from "./StorageDriver";
import { STORAGE_KEYS, STORAGE_SCHEMA_VERSION } from "./storageKeys";

export interface FocusTimerConfig { workSeconds: number; shortBreakSeconds: number; longBreakSeconds: number; longBreakEvery: number }
export interface FocusTimerSnapshot { completionId: EntityId; mode: FocusMode; phase: FocusPhase; cycle: number; status: "RUNNING" | "PAUSED" | "ERROR"; startedAt: ISODateTime; phaseStartedAt: ISODateTime; pausedAt: ISODateTime | null; pausedSeconds: number; timeZone: string; config: FocusTimerConfig; pendingDurationSeconds?: number; pendingEndedAt?: ISODateTime }
const valid = (v: unknown): v is FocusTimerSnapshot => {
  const x = v as Partial<FocusTimerSnapshot>;
  const config = x.config;
  return Boolean(x && typeof x === "object" && typeof x.completionId === "string" && (x.mode === "POMODORO" || x.mode === "STOPWATCH") && ["FOCUS", "SHORT_BREAK", "LONG_BREAK"].includes(String(x.phase)) && Number.isInteger(x.cycle) && ["RUNNING", "PAUSED", "ERROR"].includes(String(x.status)) && !Number.isNaN(Date.parse(String(x.startedAt))) && !Number.isNaN(Date.parse(String(x.phaseStartedAt))) && Number.isInteger(x.pausedSeconds) && Number(x.pausedSeconds) >= 0 && isIANATimeZone(x.timeZone) && config && Number.isInteger(config.workSeconds) && Number.isInteger(config.shortBreakSeconds) && Number.isInteger(config.longBreakSeconds) && Number.isInteger(config.longBreakEvery));
};
export class FocusSnapshotStorage {
  constructor(private driver: StorageDriver) {}
  async load() { const raw = await this.driver.getItem(STORAGE_KEYS.focusTimerSnapshot); if (!raw) return null; try { const p = JSON.parse(raw); if (p.schemaVersion !== STORAGE_SCHEMA_VERSION || !valid(p.snapshot)) { await this.clear(); return null; } return p.snapshot; } catch { await this.clear(); return null; } }
  async save(snapshot: FocusTimerSnapshot) { if (!await this.driver.setItem(STORAGE_KEYS.focusTimerSnapshot, JSON.stringify({ schemaVersion: STORAGE_SCHEMA_VERSION, snapshot }))) throw new Error("Não foi possível salvar o temporizador."); }
  async clear() { await this.driver.removeItem(STORAGE_KEYS.focusTimerSnapshot); }
}
