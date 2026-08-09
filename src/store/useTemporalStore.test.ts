import { beforeEach, describe, expect, it } from "vitest";
import { differenceInDays, getWeekOwnerMonth, getWeekStart } from "@/domain/calendarWeek";
import { createTemporalStore, initialTemporalState, type TemporalStore } from "./useTemporalStore";

const expectCoherent = (state: TemporalStore) => {
  expect(state.selectedMonth).not.toBeNull();
  expect(state.selectedWeekStart).not.toBeNull();
  expect(state.selectedDate).not.toBeNull();
  expect(getWeekStart(state.selectedWeekStart!)).toBe(state.selectedWeekStart);
  expect(getWeekOwnerMonth(state.selectedWeekStart!)).toBe(state.selectedMonth);
  expect(differenceInDays(state.selectedDate!, state.selectedWeekStart!)).toBeGreaterThanOrEqual(0);
  expect(differenceInDays(state.selectedDate!, state.selectedWeekStart!)).toBeLessThanOrEqual(6);
};

describe("estado temporal", () => {
  let store: ReturnType<typeof createTemporalStore>;
  beforeEach(() => { store = createTemporalStore(); });

  it("começa determinístico e não inicializado para SSR", () => {
    expect(store.getState()).toMatchObject(initialTemporalState);
  });

  it("inicializa pela data fornecida mantendo os invariantes", () => {
    store.getState().initialize("2026-08-08");
    expect(store.getState()).toMatchObject({ selectedMonth: "2026-08", selectedWeekStart: "2026-08-02", selectedDate: "2026-08-08", today: "2026-08-08", isInitialized: true });
    expectCoherent(store.getState());
  });

  it("seleciona a primeira semana e o primeiro dia do planejamento", () => {
    store.getState().selectMonth("2026-08");
    expect(store.getState()).toMatchObject({ selectedMonth: "2026-08", selectedWeekStart: "2026-08-02", selectedDate: "2026-08-02" });
    store.getState().selectMonth("2026-09");
    expect(store.getState()).toMatchObject({ selectedMonth: "2026-09", selectedWeekStart: "2026-08-30", selectedDate: "2026-09-01" });
    expectCoherent(store.getState());
  });

  it("sincroniza semana e mês ao selecionar uma data", () => {
    store.getState().selectDate("2026-08-30");
    expect(store.getState()).toMatchObject({ selectedMonth: "2026-09", selectedWeekStart: "2026-08-30", selectedDate: "2026-08-30" });
    expectCoherent(store.getState());
  });

  it("preserva a posição relativa ao navegar entre semanas", () => {
    store.getState().selectDate("2026-09-02");
    store.getState().nextWeek();
    expect(store.getState()).toMatchObject({ selectedWeekStart: "2026-09-06", selectedDate: "2026-09-09" });
    store.getState().previousWeek();
    expect(store.getState()).toMatchObject({ selectedWeekStart: "2026-08-30", selectedDate: "2026-09-02" });
    expectCoherent(store.getState());
  });

  it("atualiza o mês proprietário ao atravessar seu limite", () => {
    store.getState().selectDate("2026-08-26");
    store.getState().nextWeek();
    expect(store.getState()).toMatchObject({ selectedMonth: "2026-09", selectedWeekStart: "2026-08-30", selectedDate: "2026-09-02" });
    expectCoherent(store.getState());
  });

  it("reinicializa para hoje de forma coerente", () => {
    store.getState().selectMonth("2026-09");
    store.getState().resetToToday("2027-01-01");
    expect(store.getState()).toMatchObject({ selectedMonth: "2026-12", selectedWeekStart: "2026-12-27", selectedDate: "2027-01-01", today: "2027-01-01" });
    expectCoherent(store.getState());
  });
});
