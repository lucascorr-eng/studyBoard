import { describe, expect, it } from "vitest";
import { displaySeconds, effectiveSeconds, formatTimer, nextBreak } from "./focusTimer";

describe("focusTimer", () => {
  it("exclui pausas da duração efetiva", () => expect(effectiveSeconds("2026-08-09T10:00:00.000Z", "2026-08-09T10:02:00.000Z", 30)).toBe(90));
  it("congela o tempo no instante da pausa", () => expect(effectiveSeconds("2026-08-09T10:00:00.000Z", "2026-08-09T11:00:00.000Z", 0, "2026-08-09T10:00:12.000Z")).toBe(12));
  it("seleciona pausa longa após quatro ciclos", () => { expect(nextBreak(3)).toBe("SHORT_BREAK"); expect(nextBreak(4)).toBe("LONG_BREAK"); });
  it("formata regressivo e crescente", () => { expect(displaySeconds("POMODORO", "FOCUS", 10)).toBe(1490); expect(displaySeconds("STOPWATCH", "FOCUS", 10)).toBe(10); expect(formatTimer(1490)).toBe("24:50"); });
});
