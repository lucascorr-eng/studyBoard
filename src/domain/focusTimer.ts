import type { FocusMode } from "./entities";

export interface FocusConfig { workSeconds: number; shortBreakSeconds: number; longBreakSeconds: number; longBreakEvery: number }
export const FOCUS_DEFAULTS: FocusConfig = { workSeconds: 25 * 60, shortBreakSeconds: 5 * 60, longBreakSeconds: 15 * 60, longBreakEvery: 4 };
export type FocusPhase = "FOCUS" | "SHORT_BREAK" | "LONG_BREAK";

export function phaseDuration(phase: FocusPhase, config = FOCUS_DEFAULTS) {
  return phase === "FOCUS" ? config.workSeconds : phase === "SHORT_BREAK" ? config.shortBreakSeconds : config.longBreakSeconds;
}
export function nextBreak(completedCycles: number, config = FOCUS_DEFAULTS): FocusPhase {
  return completedCycles % config.longBreakEvery === 0 ? "LONG_BREAK" : "SHORT_BREAK";
}
export function effectiveSeconds(startedAt: string, now: string, pausedSeconds: number, pausedAt?: string | null) {
  const end = pausedAt ?? now;
  return Math.max(0, Math.floor((Date.parse(end) - Date.parse(startedAt)) / 1000) - pausedSeconds);
}
export function displaySeconds(mode: FocusMode, phase: FocusPhase, elapsed: number, config = FOCUS_DEFAULTS) {
  return mode === "STOPWATCH" ? elapsed : Math.max(0, phaseDuration(phase, config) - elapsed);
}
export function formatTimer(total: number) {
  const safe = Math.max(0, Math.floor(total));
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}
