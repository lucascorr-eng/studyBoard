import type { DailyChecklistItem, FocusSession, ImportantDate, MonthlyGoal, Task, User } from "./entities";
import { getWeekStart } from "./calendarWeek";
import type { EntityId, ISODateTime } from "./types";

export interface IdGenerator { generate(): EntityId }
export interface Clock { now(): ISODateTime }
export const systemClock: Clock = { now: () => new Date().toISOString() };
export const browserIdGenerator: IdGenerator = { generate: () => crypto.randomUUID() };

type BaseCreate<T extends { id: EntityId; createdAt: ISODateTime; updatedAt: ISODateTime }> = Omit<T, "id" | "createdAt" | "updatedAt">;

export class EntityFactory {
  constructor(private readonly ids: IdGenerator, private readonly clock: Clock) {}
  private stamp<T extends object>(input: T): T & { id: EntityId; createdAt: ISODateTime; updatedAt: ISODateTime } {
    const now = this.clock.now();
    return { ...input, id: this.ids.generate(), createdAt: now, updatedAt: now };
  }
  user(input: BaseCreate<User>): User { return this.stamp(input); }
  monthlyGoal(input: BaseCreate<MonthlyGoal>): MonthlyGoal { return this.stamp(input); }
  importantDate(input: BaseCreate<ImportantDate>): ImportantDate { return this.stamp(input); }
  task(input: BaseCreate<Task>): Task { return this.stamp({ ...input, weekStartDate: getWeekStart(input.weekStartDate) }); }
  checklistItem(input: BaseCreate<DailyChecklistItem>): DailyChecklistItem { return this.stamp(input); }
  focusSession(input: BaseCreate<FocusSession>): FocusSession { return this.stamp(input); }
}
