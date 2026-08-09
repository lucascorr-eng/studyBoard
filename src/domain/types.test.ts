import { describe, expect, it } from "vitest";
import { isISODate, isISODateTime, isYearMonth } from "./types";

describe("tipos temporais", () => {
  it("valida datas civis reais", () => {
    expect(isISODate("2028-02-29")).toBe(true);
    expect(isISODate("2026-02-29")).toBe(false);
    expect(isISODate("2026-13-01")).toBe(false);
  });
  it("valida mês e timestamp", () => {
    expect(isYearMonth("2026-09")).toBe(true);
    expect(isYearMonth("2026-00")).toBe(false);
    expect(isISODateTime("2026-08-08T12:00:00.000Z")).toBe(true);
    expect(isISODateTime("não-é-data")).toBe(false);
  });
});
