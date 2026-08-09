import { describe, expect, it } from "vitest";
import type { FocusSession } from "./entities";
import { aggregateSessionsByDay, buildReportSnapshot, comparePeriods, splitSessionByCivilDay } from "./reporting";

const session = (startedAt: string, endedAt: string, durationSeconds: number, timeZone = "UTC", id = startedAt): FocusSession => ({
  id, userId: "user", mode: "STOPWATCH", startedAt, endedAt, durationSeconds, timeZone,
  createdAt: startedAt, updatedAt: endedAt,
} as FocusSession);

describe("reporting", () => {
  it("mantém uma sessão dentro do próprio dia civil", () => {
    expect(splitSessionByCivilDay(session("2026-08-09T10:00:00.000Z", "2026-08-09T11:00:00.000Z", 3600))).toEqual([{ date: "2026-08-09", seconds: 3600 }]);
  });

  it("divide à meia-noite e preserva exatamente a duração total", () => {
    const parts = splitSessionByCivilDay(session("2026-08-09T23:30:00.000Z", "2026-08-10T00:30:00.000Z", 3600));
    expect(parts).toEqual([{ date: "2026-08-09", seconds: 1800 }, { date: "2026-08-10", seconds: 1800 }]);
    expect(parts.reduce((sum, part) => sum + part.seconds, 0)).toBe(3600);
  });

  it("usa o timezone imutável da sessão em offsets positivos e negativos", () => {
    expect(splitSessionByCivilDay(session("2026-08-09T02:30:00.000Z", "2026-08-09T03:30:00.000Z", 3600, "America/Sao_Paulo")).map((part) => part.date)).toEqual(["2026-08-08", "2026-08-09"]);
    expect(splitSessionByCivilDay(session("2026-08-09T13:30:00.000Z", "2026-08-09T14:30:00.000Z", 3600, "Pacific/Kiritimati")).map((part) => part.date)).toEqual(["2026-08-10"]);
  });

  it("respeita a data civil durante transição de DST", () => {
    const parts = splitSessionByCivilDay(session("2026-03-08T04:30:00.000Z", "2026-03-08T08:30:00.000Z", 14400, "America/New_York"));
    expect(parts.map((part) => part.date)).toEqual(["2026-03-07", "2026-03-08"]);
    expect(parts.reduce((sum, part) => sum + part.seconds, 0)).toBe(14400);
  });

  it("agrega sessões e não redistribui histórico após viagem", () => {
    const totals = aggregateSessionsByDay([
      session("2026-08-10T01:00:00.000Z", "2026-08-10T02:00:00.000Z", 3600, "America/Sao_Paulo", "a"),
      session("2026-08-10T01:00:00.000Z", "2026-08-10T02:00:00.000Z", 3600, "Europe/Lisbon", "b"),
    ]);
    expect(totals.get("2026-08-09")).toBe(3600);
    expect(totals.get("2026-08-10")).toBe(3600);
  });

  it("calcula meta, streak, melhor dia com empate antigo e dias zerados", () => {
    const sessions = [
      session("2026-08-01T10:00:00.000Z", "2026-08-01T12:00:00.000Z", 7200, "UTC", "1"),
      session("2026-08-02T10:00:00.000Z", "2026-08-02T12:00:00.000Z", 7200, "UTC", "2"),
      session("2026-08-04T10:00:00.000Z", "2026-08-04T12:00:00.000Z", 7200, "UTC", "3"),
    ];
    const result = buildReportSnapshot(sessions, "2026-08", "2026-08-02", "2026-08-03");
    expect(result.goalDays).toBe(3);
    expect(result.longestStreak).toBe(2);
    expect(result.bestDay?.date).toBe("2026-08-01");
    expect(result.daySeconds).toBe(0);
    expect(result.dailyTotals).toHaveLength(31);
  });

  it("produz comparações sem Infinity ou NaN", () => {
    expect(comparePeriods(0, 0)).toEqual({ kind: "NEUTRAL", percent: 0 });
    expect(comparePeriods(10, 0)).toEqual({ kind: "NEW", percent: null });
    expect(comparePeriods(15, 10)).toEqual({ kind: "PERCENT", percent: 50 });
  });
});
