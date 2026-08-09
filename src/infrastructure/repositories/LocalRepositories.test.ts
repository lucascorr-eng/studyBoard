import { describe, expect, it } from "vitest";
import type { DailyChecklistItem, FocusSession, ImportantDate, MonthlyGoal, Task, User, UserPreferences } from "@/domain/entities";
import { createRepositories } from "./LocalRepositories";
import { MemoryStorageDriver } from "@/infrastructure/storage/MemoryStorageDriver";
import { STORAGE_KEYS } from "@/infrastructure/storage/storageKeys";

const now = "2026-08-08T12:00:00.000Z";
const user = (id: string, email = `${id}@example.com`): User => ({ id, displayName: id, email, createdAt: now, updatedAt: now });
const goal = (id: string, userId: string, month = "2026-08"): MonthlyGoal => ({ id, userId, month, text: id, completed: false, createdAt: now, updatedAt: now });
const importantDate = (id: string, userId: string, date = "2026-08-20"): ImportantDate => ({ id, userId, title: id, date, priority: "HIGH", createdAt: now, updatedAt: now });
const task = (id: string, userId: string, weekStartDate = "2026-08-02"): Task => ({ id, userId, title: id, dueDate: "2026-08-20", weekStartDate, status: "PENDING", priority: "MEDIUM", createdAt: now, updatedAt: now });
const checklist = (id: string, userId: string, date = "2026-08-08"): DailyChecklistItem => ({ id, userId, date, text: id, completed: false, createdAt: now, updatedAt: now });
const session = (id: string, userId: string, startedAt = "2026-08-08T10:00:00.000Z"): FocusSession => ({ id, userId, mode: "POMODORO", startedAt, endedAt: "2026-08-08T10:25:00.000Z", durationSeconds: 1500, timeZone: "America/Sao_Paulo", createdAt: now, updatedAt: now });

describe("repositórios locais", () => {
  it("implementa CRUD e busca de usuários", async () => {
    const repositories = createRepositories(new MemoryStorageDriver());
    await repositories.users.save(user("u1"));
    expect(await repositories.users.getByEmail("U1@EXAMPLE.COM")).toMatchObject({ id: "u1" });
    expect(await repositories.users.list()).toHaveLength(1);
    await repositories.users.delete("u1");
    expect(await repositories.users.getById("u1")).toBeNull();
  });

  it("persiste preferências por usuário", async () => {
    const repositories = createRepositories(new MemoryStorageDriver());
    const preferences: UserPreferences = { userId: "u1", displayName: "Estudante", theme: "SYSTEM", dailyFocusGoalMinutes: 120, pomodoroWorkMinutes: 25, pomodoroShortBreakMinutes: 5, pomodoroLongBreakMinutes: 15, pomodoroLongBreakEvery: 4, timeZone: "America/Sao_Paulo", updatedAt: now };
    await repositories.userPreferences.save(preferences);
    await repositories.userPreferences.save({ ...preferences, theme: "DARK" });
    expect(await repositories.userPreferences.getByUserId("u1")).toMatchObject({ theme: "DARK" });
    await repositories.userPreferences.deleteByUserId("u1");
    expect(await repositories.userPreferences.getByUserId("u1")).toBeNull();
  });

  it("migra preferências da versão anterior com defaults seguros", async () => {
    const driver = new MemoryStorageDriver();
    driver.seed(STORAGE_KEYS.userPreferences, JSON.stringify({ schemaVersion: 1, records: [{ userId: "u1", theme: "LIGHT", dailyFocusGoalMinutes: 90, pomodoroWorkMinutes: 30, pomodoroShortBreakMinutes: 10, updatedAt: now }] }));
    const migrated = await createRepositories(driver).userPreferences.getByUserId("u1");
    expect(migrated).toMatchObject({ displayName: "Estudante", pomodoroLongBreakMinutes: 15, pomodoroLongBreakEvery: 4 });
    expect(migrated?.timeZone).toBeTruthy();
    expect(JSON.parse(String(await driver.getItem(STORAGE_KEYS.userPreferences))).schemaVersion).toBe(2);
  });

  it("isola e filtra metas, datas e checklist por usuário e período", async () => {
    const repositories = createRepositories(new MemoryStorageDriver());
    await repositories.monthlyGoals.save(goal("g1", "u1"));
    await repositories.monthlyGoals.save(goal("g2", "u2"));
    await repositories.importantDates.save(importantDate("d1", "u1"));
    await repositories.importantDates.save(importantDate("d2", "u1", "2026-09-01"));
    await repositories.dailyChecklist.save(checklist("c1", "u1"));
    await repositories.dailyChecklist.save(checklist("c2", "u2"));
    await repositories.dailyChecklist.save(checklist("c3", "u1", "2026-08-09"));
    expect(await repositories.monthlyGoals.listByMonth("u1", "2026-08")).toHaveLength(1);
    expect(await repositories.importantDates.listByMonth("u1", "2026-08")).toHaveLength(1);
    expect(await repositories.dailyChecklist.listByDate("u1", "2026-08-08")).toHaveLength(1);
    expect(await repositories.dailyChecklist.listByDate("u1", "2026-08-09")).toEqual([expect.objectContaining({ id: "c3" })]);
  });

  it("filtra tarefas pela semana real e pelo mês proprietário", async () => {
    const repositories = createRepositories(new MemoryStorageDriver());
    await repositories.tasks.save(task("aug", "u1", "2026-08-02"));
    await repositories.tasks.save(task("sep", "u1", "2026-08-30"));
    await repositories.tasks.save(task("other", "u2", "2026-08-30"));
    expect(await repositories.tasks.listByWeek("u1", "2026-09-02")).toEqual([expect.objectContaining({ id: "sep" })]);
    expect(await repositories.tasks.listByPlanningMonth("u1", "2026-09")).toEqual([expect.objectContaining({ id: "sep" })]);
    await repositories.tasks.save({ ...task("sep", "u1", "2026-08-30"), status: "DONE" });
    expect(await repositories.tasks.getById("sep")).toMatchObject({ status: "DONE" });
  });

  it("filtra sessões por usuário e período", async () => {
    const repositories = createRepositories(new MemoryStorageDriver());
    await repositories.focusSessions.save(session("s1", "u1"));
    await repositories.focusSessions.save(session("s2", "u2"));
    await repositories.focusSessions.save({ ...session("overlap", "u1", "2026-08-07T23:30:00.000Z"), endedAt: "2026-08-08T00:30:00.000Z", durationSeconds: 3600 });
    await repositories.focusSessions.save({ ...session("ends-at-start", "u1", "2026-08-07T22:00:00.000Z"), endedAt: "2026-08-08T00:00:00.000Z" });
    await repositories.focusSessions.save({ ...session("starts-at-end", "u1", "2026-08-09T00:00:00.000Z"), endedAt: "2026-08-09T00:25:00.000Z" });
    expect(await repositories.focusSessions.listByPeriod("u1", "2026-08-08T00:00:00.000Z", "2026-08-09T00:00:00.000Z")).toEqual([
      expect.objectContaining({ id: "s1" }),
      expect.objectContaining({ id: "overlap" }),
    ]);
  });

  it("falha com segurança para JSON corrompido e versão incompatível", async () => {
    const driver = new MemoryStorageDriver();
    driver.seed(STORAGE_KEYS.tasks, "{inválido");
    expect(await createRepositories(driver).tasks.listByPlanningMonth("u1", "2026-08")).toEqual([]);
    driver.seed(STORAGE_KEYS.tasks, JSON.stringify({ schemaVersion: 999, records: [task("x", "u1")] }));
    expect(await createRepositories(driver).tasks.getById("x")).toBeNull();
  });
});
