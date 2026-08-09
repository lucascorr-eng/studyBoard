import type { DailyChecklistRepository, FocusSessionRepository, ImportantDateRepository, MonthlyGoalRepository, Repositories, TaskRepository, UserPreferencesRepository, UserRepository } from "@/application/repositories";
import { getWeekOwnerMonth, getWeekStart } from "@/domain/calendarWeek";
import { isDailyChecklistItem, isFocusSession, isImportantDate, isMonthlyGoal, isTask, isUser, isUserPreferences, type DailyChecklistItem, type FocusSession, type ImportantDate, type MonthlyGoal, type Task, type User, type UserPreferences } from "@/domain/entities";
import type { EntityId, ISODate, ISODateTime, YearMonth } from "@/domain/types";
import type { StorageDriver } from "@/infrastructure/storage/StorageDriver";
import { STORAGE_KEYS } from "@/infrastructure/storage/storageKeys";
import { VersionedCollection } from "@/infrastructure/storage/VersionedCollection";

class EntityCollection<T extends { id: EntityId }> {
  constructor(protected readonly collection: VersionedCollection<T>) {}
  async getById(id: EntityId): Promise<T | null> { return (await this.collection.read()).find((item) => item.id === id) ?? null; }
  async save(entity: T): Promise<void> {
    const records = await this.collection.read();
    const index = records.findIndex((item) => item.id === entity.id);
    if (index >= 0) records[index] = entity; else records.push(entity);
    await this.collection.write(records);
  }
  async delete(id: EntityId): Promise<void> { await this.collection.write((await this.collection.read()).filter((item) => item.id !== id)); }
}

class LocalUserRepository extends EntityCollection<User> implements UserRepository {
  async list(): Promise<User[]> { return this.collection.read(); }
  async getByEmail(email: string): Promise<User | null> { return (await this.collection.read()).find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null; }
}

class LocalUserPreferencesRepository implements UserPreferencesRepository {
  constructor(private readonly collection: VersionedCollection<UserPreferences>) {}
  async getByUserId(userId: EntityId): Promise<UserPreferences | null> { return (await this.collection.read()).find((item) => item.userId === userId) ?? null; }
  async save(preferences: UserPreferences): Promise<void> {
    const records = await this.collection.read();
    const index = records.findIndex((item) => item.userId === preferences.userId);
    if (index >= 0) records[index] = preferences; else records.push(preferences);
    await this.collection.write(records);
  }
  async deleteByUserId(userId: EntityId): Promise<void> { await this.collection.write((await this.collection.read()).filter((item) => item.userId !== userId)); }
}

class LocalMonthlyGoalRepository extends EntityCollection<MonthlyGoal> implements MonthlyGoalRepository {
  async listByMonth(userId: EntityId, month: YearMonth): Promise<MonthlyGoal[]> { return (await this.collection.read()).filter((item) => item.userId === userId && item.month === month); }
}

class LocalImportantDateRepository extends EntityCollection<ImportantDate> implements ImportantDateRepository {
  async listByMonth(userId: EntityId, month: YearMonth): Promise<ImportantDate[]> { return (await this.collection.read()).filter((item) => item.userId === userId && item.date.slice(0, 7) === month); }
}

class LocalTaskRepository extends EntityCollection<Task> implements TaskRepository {
  async listByWeek(userId: EntityId, date: ISODate): Promise<Task[]> {
    const weekStart = getWeekStart(date);
    return (await this.collection.read()).filter((item) => item.userId === userId && item.weekStartDate === weekStart);
  }
  async listByPlanningMonth(userId: EntityId, month: YearMonth): Promise<Task[]> { return (await this.collection.read()).filter((item) => item.userId === userId && getWeekOwnerMonth(item.weekStartDate) === month); }
}

class LocalDailyChecklistRepository extends EntityCollection<DailyChecklistItem> implements DailyChecklistRepository {
  async listByDate(userId: EntityId, date: ISODate): Promise<DailyChecklistItem[]> { return (await this.collection.read()).filter((item) => item.userId === userId && item.date === date); }
}

class LocalFocusSessionRepository extends EntityCollection<FocusSession> implements FocusSessionRepository {
  async listByPeriod(userId: EntityId, startedAt: ISODateTime, endedAt: ISODateTime): Promise<FocusSession[]> { return (await this.collection.read()).filter((item) => item.userId === userId && item.startedAt < endedAt && item.endedAt > startedAt); }
}

const migrateLegacyFocusSession = (value: unknown): unknown => {
  if (!value || typeof value !== "object" || "timeZone" in value) return value;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return { ...value, timeZone };
};

const migrateLegacyPreferences = (value: unknown): unknown => {
  if (!value || typeof value !== "object") return value;
  const current = value as Partial<UserPreferences>;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return { ...current, displayName: current.displayName ?? "Estudante", pomodoroLongBreakMinutes: current.pomodoroLongBreakMinutes ?? 15, pomodoroLongBreakEvery: current.pomodoroLongBreakEvery ?? 4, timeZone: current.timeZone ?? timeZone };
};

export function createRepositories(driver: StorageDriver): Repositories {
  return {
    users: new LocalUserRepository(new VersionedCollection(driver, STORAGE_KEYS.users, isUser)),
    userPreferences: new LocalUserPreferencesRepository(new VersionedCollection(driver, STORAGE_KEYS.userPreferences, isUserPreferences, migrateLegacyPreferences, 2, [1, 2])),
    monthlyGoals: new LocalMonthlyGoalRepository(new VersionedCollection(driver, STORAGE_KEYS.monthlyGoals, isMonthlyGoal)),
    importantDates: new LocalImportantDateRepository(new VersionedCollection(driver, STORAGE_KEYS.importantDates, isImportantDate)),
    tasks: new LocalTaskRepository(new VersionedCollection(driver, STORAGE_KEYS.tasks, isTask)),
    dailyChecklist: new LocalDailyChecklistRepository(new VersionedCollection(driver, STORAGE_KEYS.dailyChecklist, isDailyChecklistItem)),
    focusSessions: new LocalFocusSessionRepository(new VersionedCollection(driver, STORAGE_KEYS.focusSessions, isFocusSession, migrateLegacyFocusSession)),
  };
}
