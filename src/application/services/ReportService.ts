import type { FocusSessionRepository } from "@/application/repositories";
import { buildReportSnapshot, getReportQueryWindow, type ReportSnapshot } from "@/domain/reporting";
import type { EntityId, ISODate, YearMonth } from "@/domain/types";

export interface ReportOperations { load(month: YearMonth, weekStart: ISODate, selectedDate: ISODate, dailyGoalMinutes?: number): Promise<ReportSnapshot> }

export class ReportService implements ReportOperations {
  constructor(private readonly repository: FocusSessionRepository, private readonly userId: EntityId) {}
  async load(month: YearMonth, weekStart: ISODate, selectedDate: ISODate, dailyGoalMinutes = 120): Promise<ReportSnapshot> {
    const window = getReportQueryWindow(month, weekStart);
    const sessions = await this.repository.listByPeriod(this.userId, window.start, window.end);
    return buildReportSnapshot(sessions, month, weekStart, selectedDate, dailyGoalMinutes * 60);
  }
}
