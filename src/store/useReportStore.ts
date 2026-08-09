import { create, type StateCreator } from "zustand";
import type { ReportOperations } from "@/application/services/ReportService";
import type { ReportSnapshot } from "@/domain/reporting";
import type { ISODate, YearMonth } from "@/domain/types";
import { reportService } from "@/services/reportService";
import { isStaleApplicationRequest } from "@/services/applicationServices";

interface ReportState { snapshot: ReportSnapshot | null; status: "IDLE" | "LOADING" | "READY" | "EMPTY" | "ERROR"; error: string | null; requestId: number; period: { month: YearMonth; weekStart: ISODate; selectedDate: ISODate; dailyGoalMinutes: number } | null }
interface ReportActions { load(month: YearMonth, weekStart: ISODate, selectedDate: ISODate, dailyGoalMinutes?: number): Promise<void>; retry(): Promise<void> }
export type ReportStore = ReportState & ReportActions;

export const createReportStore = (service: ReportOperations): StateCreator<ReportStore> => (set, get) => ({
  snapshot: null, status: "IDLE", error: null, requestId: 0, period: null,
  load: async (month, weekStart, selectedDate, dailyGoalMinutes = 120) => {
    const requestId = get().requestId + 1;
    set({ requestId, period: { month, weekStart, selectedDate, dailyGoalMinutes }, status: "LOADING", error: null, snapshot: null });
    try {
      const snapshot = await service.load(month, weekStart, selectedDate, dailyGoalMinutes);
      if (get().requestId !== requestId) return;
      set({ snapshot, status: snapshot.monthSeconds === 0 && snapshot.weekSeconds === 0 && snapshot.daySeconds === 0 ? "EMPTY" : "READY" });
    } catch (error) {
      if (isStaleApplicationRequest(error)) return;
      if (get().requestId !== requestId) return;
      set({ status: "ERROR", error: error instanceof Error ? error.message : "Não foi possível carregar o relatório." });
    }
  },
  retry: async () => { const period = get().period; if (period) await get().load(period.month, period.weekStart, period.selectedDate, period.dailyGoalMinutes); },
});

export const useReportStore = create<ReportStore>(createReportStore(reportService));
