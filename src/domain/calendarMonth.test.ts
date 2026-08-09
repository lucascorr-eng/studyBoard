import { describe, expect, it } from "vitest";
import { formatMonthLabel, getCalendarGrid, getLocalTodayISO, getNextMonth, getPreviousMonth } from "./calendarMonth";

describe("calendário mensal", () => {
  it("gera calendários com quatro, cinco e seis semanas", () => {
    expect(getCalendarGrid("2026-02", "2026-02-10", "2026-02-10")).toHaveLength(4);
    expect(getCalendarGrid("2026-09", "2026-09-10", "2026-09-10")).toHaveLength(5);
    expect(getCalendarGrid("2026-08", "2026-08-10", "2026-08-10")).toHaveLength(6);
  });

  it("inclui dias adjacentes em semanas completas", () => {
    const grid = getCalendarGrid("2026-09", "2026-09-01", "2026-09-01");
    expect(grid[0][0]).toMatchObject({ date: "2026-08-30", isCurrentMonth: false });
    expect(grid.at(-1)?.at(-1)).toMatchObject({ date: "2026-10-03", isCurrentMonth: false });
    expect(grid.flat().find((day) => day.date === "2026-09-01")).toMatchObject({ isToday: true, isSelected: true });
  });

  it("navega entre meses e anos e formata em português", () => {
    expect(getPreviousMonth("2026-01")).toBe("2025-12");
    expect(getNextMonth("2026-12")).toBe("2027-01");
    expect(formatMonthLabel("2026-08")).toBe("Agosto 2026");
  });

  it("obtém a data civil local sem usar ISO UTC", () => {
    expect(getLocalTodayISO(new Date(2026, 7, 8, 23, 30))).toBe("2026-08-08");
  });
});
