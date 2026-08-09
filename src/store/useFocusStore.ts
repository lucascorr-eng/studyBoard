import { create } from "zustand";
import type { FocusMode } from "@/domain/entities";
import { displaySeconds, effectiveSeconds, FOCUS_DEFAULTS, nextBreak, phaseDuration, type FocusPhase } from "@/domain/focusTimer";
import type { ISODateTime } from "@/domain/types";
import type { FocusTimerSnapshot } from "@/infrastructure/storage/FocusSnapshotStorage";
import { focusService } from "@/services/focusService";
import { getFocusSnapshotStorage, isStaleApplicationRequest } from "@/services/applicationServices";
import { usePreferencesStore } from "@/store/usePreferencesStore";

type FocusStatus = "IDLE" | "RUNNING" | "PAUSED" | "COMPLETING" | "ERROR";
interface FocusStore {
  initialized: boolean; status: FocusStatus; mode: FocusMode; phase: FocusPhase; cycle: number; snapshot: FocusTimerSnapshot | null; error: string | null;
  initialize(): Promise<void>; setMode(mode: FocusMode): void; start(): Promise<void>; pause(): Promise<void>; resume(): Promise<void>; finish(): Promise<void>; cancel(): Promise<void>; retry(): Promise<void>; checkPomodoro(): Promise<void>; seconds(now?: string): number;
}
const storage = () => getFocusSnapshotStorage();
const now = () => new Date().toISOString() as ISODateTime;
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const id = () => crypto.randomUUID();
const message = (e: unknown) => e instanceof Error ? e.message : "Não foi possível concluir a sessão.";
const currentConfig = () => {
  const preferences = usePreferencesStore.getState().preferences;
  return preferences ? { workSeconds: preferences.pomodoroWorkMinutes * 60, shortBreakSeconds: preferences.pomodoroShortBreakMinutes * 60, longBreakSeconds: preferences.pomodoroLongBreakMinutes * 60, longBreakEvery: preferences.pomodoroLongBreakEvery } : FOCUS_DEFAULTS;
};

export const useFocusStore = create<FocusStore>((set, get) => ({
  initialized: false, status: "IDLE", mode: "POMODORO", phase: "FOCUS", cycle: 1, snapshot: null, error: null,
  initialize: async () => {
    if (get().initialized) return;
    const snapshot = await storage().load();
    set(snapshot ? { initialized: true, snapshot, status: snapshot.status, mode: snapshot.mode, phase: snapshot.phase, cycle: snapshot.cycle } : { initialized: true });
    if (snapshot?.status === "RUNNING") await get().checkPomodoro();
  },
  setMode: (mode) => { if (get().status === "IDLE") set({ mode, phase: "FOCUS", cycle: 1 }); },
  start: async () => {
    if (get().status !== "IDLE") return;
    const timestamp = now();
    const preferences = usePreferencesStore.getState().preferences;
    const snapshot: FocusTimerSnapshot = { completionId: id(), mode: get().mode, phase: "FOCUS", cycle: get().cycle, status: "RUNNING", startedAt: timestamp, phaseStartedAt: timestamp, pausedAt: null, pausedSeconds: 0, timeZone: preferences?.timeZone ?? zone(), config: currentConfig() };
    await storage().save(snapshot); set({ snapshot, status: "RUNNING", phase: "FOCUS", error: null });
  },
  pause: async () => { const s = get().snapshot; if (!s || get().status !== "RUNNING") return; const next = { ...s, status: "PAUSED" as const, pausedAt: now() }; await storage().save(next); set({ snapshot: next, status: "PAUSED" }); },
  resume: async () => { const s = get().snapshot; if (!s || get().status !== "PAUSED" || !s.pausedAt) return; const next = { ...s, status: "RUNNING" as const, pausedSeconds: s.pausedSeconds + Math.max(0, Math.floor((Date.parse(now()) - Date.parse(s.pausedAt)) / 1000)), pausedAt: null }; await storage().save(next); set({ snapshot: next, status: "RUNNING" }); },
  finish: async () => {
    const s = get().snapshot; if (!s || !["RUNNING", "PAUSED", "ERROR"].includes(get().status) || s.phase !== "FOCUS") return;
    const endedAt = s.pendingEndedAt ?? now(); const duration = s.pendingDurationSeconds ?? effectiveSeconds(s.phaseStartedAt, endedAt, s.pausedSeconds, s.pausedAt);
    set({ status: "COMPLETING", error: null });
    try {
      await focusService.complete({ completionId: s.completionId, mode: s.mode, startedAt: s.phaseStartedAt, endedAt, durationSeconds: duration, timeZone: s.timeZone });
      if (s.mode === "POMODORO") { const completed = s.cycle; const timestamp = now(); const phase = nextBreak(completed, s.config); const next: FocusTimerSnapshot = { ...s, completionId: id(), phase, cycle: completed, status: "PAUSED", startedAt: timestamp, phaseStartedAt: timestamp, pausedAt: timestamp, pausedSeconds: 0, pendingDurationSeconds: undefined, pendingEndedAt: undefined }; await storage().save(next); set({ snapshot: next, status: "PAUSED", phase, cycle: completed }); }
      else { await storage().clear(); set({ snapshot: null, status: "IDLE", phase: "FOCUS", cycle: 1 }); }
    } catch (e) { if (isStaleApplicationRequest(e)) return; const failed = { ...s, status: "ERROR" as const, pendingDurationSeconds: duration, pendingEndedAt: endedAt }; await storage().save(failed); set({ snapshot: failed, status: "ERROR", error: message(e) }); }
  },
  cancel: async () => { if (get().status === "COMPLETING") return; await storage().clear(); set({ snapshot: null, status: "IDLE", phase: "FOCUS", cycle: 1, error: null }); },
  retry: async () => { if (get().status === "ERROR") await get().finish(); },
  checkPomodoro: async () => {
    const s = get().snapshot; if (!s || s.mode !== "POMODORO" || get().status !== "RUNNING") return;
    const elapsed = effectiveSeconds(s.phaseStartedAt, now(), s.pausedSeconds, s.pausedAt);
    if (elapsed < phaseDuration(s.phase, s.config)) return;
    if (s.phase === "FOCUS") { const capped = { ...s, pendingDurationSeconds: phaseDuration("FOCUS", s.config), pendingEndedAt: now() }; set({ snapshot: capped }); await get().finish(); }
    else { const timestamp = now(); const next: FocusTimerSnapshot = { ...s, completionId: id(), phase: "FOCUS", cycle: s.cycle + 1, status: "PAUSED", startedAt: timestamp, phaseStartedAt: timestamp, pausedAt: timestamp, pausedSeconds: 0 }; await storage().save(next); set({ snapshot: next, status: "PAUSED", phase: "FOCUS", cycle: s.cycle + 1 }); }
  },
  seconds: (at = now()) => { const s = get().snapshot; if (!s) return get().mode === "POMODORO" ? currentConfig().workSeconds : 0; const elapsed = effectiveSeconds(s.phaseStartedAt, at, s.pausedSeconds, s.pausedAt); return displaySeconds(s.mode, s.phase, elapsed, s.config); },
}));
