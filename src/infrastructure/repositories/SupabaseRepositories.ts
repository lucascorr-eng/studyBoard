import type { SupabaseClient, User as SupabaseUser } from "@supabase/supabase-js";
import type {
  DailyChecklistRepository,
  FocusSessionRepository,
  ImportantDateRepository,
  MonthlyGoalRepository,
  Repositories,
  TaskRepository,
  UserPreferencesRepository,
  UserRepository,
} from "@/application/repositories";
import { listWeeksForMonth } from "@/domain/calendarWeek";
import {
  isDailyChecklistItem,
  isFocusSession,
  isImportantDate,
  isMonthlyGoal,
  isTask,
  isUser,
  isUserPreferences,
  type DailyChecklistItem,
  type FocusSession,
  type ImportantDate,
  type MonthlyGoal,
  type Task,
  type User,
  type UserPreferences,
} from "@/domain/entities";
import type { EntityId, ISODate, ISODateTime, YearMonth } from "@/domain/types";

type Row = Record<string, unknown>;
type OwnedEntity = { id: EntityId; userId: EntityId };
type QueryResult = { data: unknown; error: { code?: string; message?: string } | null };

const publicMessage = (error: QueryResult["error"]): string => {
  if (!error) return "Não foi possível concluir a operação.";
  if (error.code === "PGRST301" || error.code === "42501") return "Sua sessão não autoriza esta operação.";
  if (error.code === "23505") return "Este registro já existe.";
  if (error.code?.startsWith("23")) return "Os dados informados não atendem às regras da aplicação.";
  return "Não foi possível acessar seus dados. Verifique a conexão e tente novamente.";
};

const unwrap = (result: QueryResult): unknown => {
  if (result.error) throw new Error(publicMessage(result.error));
  return result.data;
};

const rows = (result: QueryResult): Row[] => {
  const value = unwrap(result);
  if (!Array.isArray(value)) throw new Error("O servidor retornou dados inválidos.");
  return value as Row[];
};

const asString = (value: unknown) => typeof value === "string" ? value : "";
const base = (row: Row) => ({
  id: asString(row.id),
  userId: asString(row.user_id),
  createdAt: asString(row.created_at),
  updatedAt: asString(row.updated_at),
});

export const mapMonthlyGoal = (row: Row): MonthlyGoal => validate({ ...base(row), month: asString(row.month).slice(0, 7), text: asString(row.text), completed: row.completed }, isMonthlyGoal);
export const mapImportantDate = (row: Row): ImportantDate => validate({ ...base(row), title: asString(row.title), date: row.date, priority: row.priority }, isImportantDate);
export const mapTask = (row: Row): Task => validate({ ...base(row), title: asString(row.title), description: row.description === null ? undefined : row.description, dueDate: row.due_date, status: row.status, priority: row.priority, weekStartDate: row.week_start_date }, isTask);
export const mapChecklistItem = (row: Row): DailyChecklistItem => validate({ ...base(row), date: row.date, text: asString(row.text), completed: row.completed }, isDailyChecklistItem);
export const mapFocusSession = (row: Row): FocusSession => validate({ ...base(row), mode: row.mode, startedAt: row.started_at, endedAt: row.ended_at, durationSeconds: row.duration_seconds, timeZone: row.time_zone }, isFocusSession);
export const mapUserPreferences = (row: Row): UserPreferences => validate({ userId: asString(row.user_id), displayName: asString(row.display_name), theme: row.theme, dailyFocusGoalMinutes: row.daily_focus_goal_minutes, pomodoroWorkMinutes: row.pomodoro_work_minutes, pomodoroShortBreakMinutes: row.pomodoro_short_break_minutes, pomodoroLongBreakMinutes: row.pomodoro_long_break_minutes, pomodoroLongBreakEvery: row.pomodoro_long_break_every, timeZone: row.time_zone, updatedAt: row.updated_at }, isUserPreferences);

function validate<T>(value: unknown, guard: (item: unknown) => item is T): T {
  if (!guard(value)) throw new Error("O servidor retornou dados inválidos.");
  return value;
}

function requireOwner(expected: EntityId, actual: EntityId) {
  if (expected !== actual) throw new Error("O registro não pertence ao usuário autenticado.");
}

abstract class SupabaseOwnedRepository<T extends OwnedEntity> {
  constructor(protected readonly client: SupabaseClient, protected readonly userId: EntityId, protected readonly table: string) {}
  protected abstract map(row: Row): T;
  protected abstract payload(entity: T): Row;

  async getById(id: EntityId): Promise<T | null> {
    const result = await this.client.from(this.table).select("*").eq("id", id).eq("user_id", this.userId).maybeSingle();
    const value = unwrap(result);
    return value ? this.map(value as Row) : null;
  }

  async save(entity: T): Promise<void> {
    requireOwner(this.userId, entity.userId);
    unwrap(await this.client.from(this.table).upsert(this.payload(entity), { onConflict: "id" }).select("id").single());
  }

  async delete(id: EntityId): Promise<void> {
    unwrap(await this.client.from(this.table).delete().eq("id", id).eq("user_id", this.userId).select("id").maybeSingle());
  }

  protected mapRows(result: QueryResult): T[] { return rows(result).map((row) => this.map(row)); }
}

class SupabaseMonthlyGoalRepository extends SupabaseOwnedRepository<MonthlyGoal> implements MonthlyGoalRepository {
  constructor(client: SupabaseClient, userId: EntityId) { super(client, userId, "monthly_goals"); }
  protected map = mapMonthlyGoal;
  protected payload(entity: MonthlyGoal): Row { return { id: entity.id, user_id: this.userId, month: `${entity.month}-01`, text: entity.text, completed: entity.completed }; }
  async listByMonth(userId: EntityId, month: YearMonth) { requireOwner(this.userId, userId); return this.mapRows(await this.client.from(this.table).select("*").eq("user_id", this.userId).eq("month", `${month}-01`).order("created_at")); }
}

class SupabaseImportantDateRepository extends SupabaseOwnedRepository<ImportantDate> implements ImportantDateRepository {
  constructor(client: SupabaseClient, userId: EntityId) { super(client, userId, "important_dates"); }
  protected map = mapImportantDate;
  protected payload(entity: ImportantDate): Row { return { id: entity.id, user_id: this.userId, title: entity.title, date: entity.date, priority: entity.priority }; }
  async listByMonth(userId: EntityId, month: YearMonth) { requireOwner(this.userId, userId); return this.mapRows(await this.client.from(this.table).select("*").eq("user_id", this.userId).gte("date", `${month}-01`).lt("date", nextMonth(month)).order("date").order("created_at")); }
}

class SupabaseTaskRepository extends SupabaseOwnedRepository<Task> implements TaskRepository {
  constructor(client: SupabaseClient, userId: EntityId) { super(client, userId, "tasks"); }
  protected map = mapTask;
  protected payload(entity: Task): Row { return { id: entity.id, user_id: this.userId, title: entity.title, description: entity.description || null, due_date: entity.dueDate, status: entity.status, priority: entity.priority, week_start_date: entity.weekStartDate }; }
  async listByWeek(userId: EntityId, weekStartDate: ISODate) { requireOwner(this.userId, userId); return this.mapRows(await this.client.from(this.table).select("*").eq("user_id", this.userId).eq("week_start_date", weekStartDate).order("due_date").order("created_at")); }
  async listByPlanningMonth(userId: EntityId, month: YearMonth) { requireOwner(this.userId, userId); return this.mapRows(await this.client.from(this.table).select("*").eq("user_id", this.userId).in("week_start_date", listWeeksForMonth(month)).order("week_start_date").order("due_date").order("created_at")); }
}

class SupabaseDailyChecklistRepository extends SupabaseOwnedRepository<DailyChecklistItem> implements DailyChecklistRepository {
  constructor(client: SupabaseClient, userId: EntityId) { super(client, userId, "daily_checklist_items"); }
  protected map = mapChecklistItem;
  protected payload(entity: DailyChecklistItem): Row { return { id: entity.id, user_id: this.userId, date: entity.date, text: entity.text, completed: entity.completed }; }
  async listByDate(userId: EntityId, date: ISODate) { requireOwner(this.userId, userId); return this.mapRows(await this.client.from(this.table).select("*").eq("user_id", this.userId).eq("date", date).order("created_at")); }
}

class SupabaseFocusSessionRepository extends SupabaseOwnedRepository<FocusSession> implements FocusSessionRepository {
  constructor(client: SupabaseClient, userId: EntityId) { super(client, userId, "focus_sessions"); }
  protected map = mapFocusSession;
  protected payload(entity: FocusSession): Row { return { id: entity.id, user_id: this.userId, mode: entity.mode, started_at: entity.startedAt, ended_at: entity.endedAt, duration_seconds: entity.durationSeconds, time_zone: entity.timeZone }; }
  async listByPeriod(userId: EntityId, startedAt: ISODateTime, endedAt: ISODateTime) { requireOwner(this.userId, userId); return this.mapRows(await this.client.from(this.table).select("*").eq("user_id", this.userId).lt("started_at", endedAt).gt("ended_at", startedAt).order("started_at")); }
}

class SupabasePreferencesRepository implements UserPreferencesRepository {
  constructor(private readonly client: SupabaseClient, private readonly userId: EntityId) {}
  async getByUserId(userId: EntityId) { requireOwner(this.userId, userId); const value = unwrap(await this.client.from("user_preferences").select("*").eq("user_id", this.userId).maybeSingle()); return value ? mapUserPreferences(value as Row) : null; }
  async save(entity: UserPreferences) { requireOwner(this.userId, entity.userId); unwrap(await this.client.from("user_preferences").upsert({ user_id: this.userId, display_name: entity.displayName, theme: entity.theme, daily_focus_goal_minutes: entity.dailyFocusGoalMinutes, pomodoro_work_minutes: entity.pomodoroWorkMinutes, pomodoro_short_break_minutes: entity.pomodoroShortBreakMinutes, pomodoro_long_break_minutes: entity.pomodoroLongBreakMinutes, pomodoro_long_break_every: entity.pomodoroLongBreakEvery, time_zone: entity.timeZone }).select("user_id").single()); }
  async deleteByUserId(userId: EntityId) { requireOwner(this.userId, userId); unwrap(await this.client.from("user_preferences").delete().eq("user_id", this.userId).select("user_id").maybeSingle()); }
}

class SupabaseCurrentUserRepository implements UserRepository {
  constructor(private readonly client: SupabaseClient, private readonly userId: EntityId) {}
  private map(user: SupabaseUser): User {
    const value = { id: user.id, email: user.email ?? "", displayName: String(user.user_metadata?.display_name ?? user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "Estudante"), createdAt: user.created_at, updatedAt: user.updated_at ?? user.created_at };
    return validate(value, isUser);
  }
  private async current(): Promise<User | null> { const { data, error } = await this.client.auth.getUser(); if (error) throw new Error("Sua sessão expirou. Entre novamente."); return data.user && data.user.id === this.userId ? this.map(data.user) : null; }
  async getById(id: EntityId) { return id === this.userId ? this.current() : null; }
  async list() { const user = await this.current(); return user ? [user] : []; }
  async getByEmail(email: string) { const user = await this.current(); return user?.email.toLowerCase() === email.toLowerCase() ? user : null; }
  async save() { throw new Error("A identidade é gerenciada pelo Supabase Auth."); }
  async delete() { throw new Error("A identidade é gerenciada pelo Supabase Auth."); }
}

function nextMonth(month: YearMonth): string {
  const [year, value] = month.split("-").map(Number);
  return new Date(Date.UTC(year, value, 1)).toISOString().slice(0, 10);
}

export function createSupabaseRepositories(client: SupabaseClient, userId: EntityId): Repositories {
  return {
    users: new SupabaseCurrentUserRepository(client, userId),
    userPreferences: new SupabasePreferencesRepository(client, userId),
    monthlyGoals: new SupabaseMonthlyGoalRepository(client, userId),
    importantDates: new SupabaseImportantDateRepository(client, userId),
    tasks: new SupabaseTaskRepository(client, userId),
    dailyChecklist: new SupabaseDailyChecklistRepository(client, userId),
    focusSessions: new SupabaseFocusSessionRepository(client, userId),
  };
}
