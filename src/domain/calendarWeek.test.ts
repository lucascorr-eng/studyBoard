import { describe, expect, it } from "vitest";
import { addDays, formatWeekLabel, getFirstDateInWeekForMonth, getNextWeekStart, getPreviousWeekStart, getWeekEnd, getWeekNumber, getWeekOwnerMonth, getWeekStart, listWeeksForMonth } from "./calendarWeek";

describe("regra oficial de semanas", () => {
  it("usa semanas reais de domingo a sábado", () => {
    expect(getWeekStart("2026-08-08")).toBe("2026-08-02");
    expect(getWeekEnd("2026-08-08")).toBe("2026-08-08");
    expect(getPreviousWeekStart("2026-08-02")).toBe("2026-07-26");
    expect(getNextWeekStart("2026-08-02")).toBe("2026-08-09");
  });

  it("atribui a semana ao mês da maioria dos dias", () => {
    expect(getWeekOwnerMonth("2026-07-26")).toBe("2026-07");
    expect(getWeekOwnerMonth("2026-08-02")).toBe("2026-08");
    expect(getWeekOwnerMonth("2026-08-30")).toBe("2026-09");
  });

  it("reproduz agosto e setembro de 2026 da documentação", () => {
    expect(listWeeksForMonth("2026-08")).toEqual(["2026-08-02", "2026-08-09", "2026-08-16", "2026-08-23"]);
    expect(listWeeksForMonth("2026-09")).toEqual(["2026-08-30", "2026-09-06", "2026-09-13", "2026-09-20", "2026-09-27"]);
    expect(getWeekNumber("2026-09-02")).toBe(1);
    expect(formatWeekLabel("2026-09-02")).toBe("Semana 1 · 30 ago – 05 set");
    expect(getFirstDateInWeekForMonth("2026-08-30", "2026-09")).toBe("2026-09-01");
  });

  it("trata viradas de ano e anos bissextos sem depender do fuso", () => {
    expect(getWeekStart("2027-01-01")).toBe("2026-12-27");
    expect(getWeekOwnerMonth("2026-12-27")).toBe("2026-12");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2028-02-29", 1)).toBe("2028-03-01");
  });
});
