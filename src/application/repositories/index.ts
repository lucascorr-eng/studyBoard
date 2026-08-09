import type { DailyChecklistItem, FocusSession, ImportantDate, MonthlyGoal, Task, User, UserPreferences } from "@/domain/entities";
import type { EntityId, ISODate, ISODateTime, YearMonth } from "@/domain/types";

interface EntityRepository<T> {
  getById(id: EntityId): Promise<T | null>;
  save(entity: T): Promise<void>;
  delete(id: EntityId): Promise<void>;
}

export interface UserRepository extends EntityRepository<User> {
  list(): Promise<User[]>;
  getByEmail(email: string): Promise<User | null>;
}

export interface UserPreferencesRepository {
  getByUserId(userId: EntityId): Promise<UserPreferences | null>;
  save(preferences: UserPreferences): Promise<void>;
  deleteByUserId(userId: EntityId): Promise<void>;
}

export interface MonthlyGoalRepository extends EntityRepository<MonthlyGoal> {
  listByMonth(userId: EntityId, month: YearMonth): Promise<MonthlyGoal[]>;
}

export interface ImportantDateRepository extends EntityRepository<ImportantDate> {
  listByMonth(userId: EntityId, month: YearMonth): Promise<ImportantDate[]>;
}

export interface TaskRepository extends EntityRepository<Task> {
  listByWeek(userId: EntityId, weekStartDate: ISODate): Promise<Task[]>;
  listByPlanningMonth(userId: EntityId, month: YearMonth): Promise<Task[]>;
}

export interface DailyChecklistRepository extends EntityRepository<DailyChecklistItem> {
  listByDate(userId: EntityId, date: ISODate): Promise<DailyChecklistItem[]>;
}

export interface FocusSessionRepository extends EntityRepository<FocusSession> {
  listByPeriod(userId: EntityId, startedAt: ISODateTime, endedAt: ISODateTime): Promise<FocusSession[]>;
}

export interface Repositories {
  users: UserRepository;
  userPreferences: UserPreferencesRepository;
  monthlyGoals: MonthlyGoalRepository;
  importantDates: ImportantDateRepository;
  tasks: TaskRepository;
  dailyChecklist: DailyChecklistRepository;
  focusSessions: FocusSessionRepository;
}
