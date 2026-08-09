import { describe, expect, it } from "vitest";
import { mapChecklistItem, mapFocusSession, mapImportantDate, mapMonthlyGoal, mapTask, mapUserPreferences } from "./SupabaseRepositories";

const timestamps = { created_at: "2026-08-09T12:00:00.000Z", updated_at: "2026-08-09T12:01:00.000Z" };
const owner = { id: "11111111-1111-4111-8111-111111111111", user_id: "22222222-2222-4222-8222-222222222222", ...timestamps };

describe("Supabase repository mappers", () => {
  it("converte as entidades funcionais para os contratos do domínio", () => {
    expect(mapMonthlyGoal({ ...owner, month: "2026-08-01", text: "Estudar", completed: false })).toMatchObject({ month: "2026-08", userId: owner.user_id });
    expect(mapImportantDate({ ...owner, title: "Prova", date: "2026-08-20", priority: "HIGH" })).toMatchObject({ title: "Prova", date: "2026-08-20" });
    expect(mapTask({ ...owner, title: "Tarefa", description: null, due_date: "2026-08-20", status: "PENDING", priority: "MEDIUM", week_start_date: "2026-08-16" })).toMatchObject({ description: undefined, dueDate: "2026-08-20", weekStartDate: "2026-08-16" });
    expect(mapChecklistItem({ ...owner, date: "2026-08-20", text: "Revisar", completed: true })).toMatchObject({ text: "Revisar", completed: true });
    expect(mapFocusSession({ ...owner, mode: "STOPWATCH", started_at: "2026-08-09T10:00:00.000Z", ended_at: "2026-08-09T10:30:00.000Z", duration_seconds: 1800, time_zone: "America/Sao_Paulo" })).toMatchObject({ durationSeconds: 1800, timeZone: "America/Sao_Paulo" });
  });

  it("converte preferências e mantém o timestamp do servidor", () => {
    expect(mapUserPreferences({ user_id: owner.user_id, display_name: "Lucas", theme: "SYSTEM", daily_focus_goal_minutes: 120, pomodoro_work_minutes: 25, pomodoro_short_break_minutes: 5, pomodoro_long_break_minutes: 15, pomodoro_long_break_every: 4, time_zone: "America/Sao_Paulo", updated_at: timestamps.updated_at })).toEqual({ userId: owner.user_id, displayName: "Lucas", theme: "SYSTEM", dailyFocusGoalMinutes: 120, pomodoroWorkMinutes: 25, pomodoroShortBreakMinutes: 5, pomodoroLongBreakMinutes: 15, pomodoroLongBreakEvery: 4, timeZone: "America/Sao_Paulo", updatedAt: timestamps.updated_at });
  });

  it("rejeita respostas remotas incompatíveis", () => {
    expect(() => mapTask({ ...owner, title: "Tarefa", due_date: "inválida", status: "PENDING", priority: "LOW", week_start_date: "2026-08-16" })).toThrow("servidor retornou dados inválidos");
  });
});
