import { describe, expect, it } from "vitest";
import { validateGoalText, validateImportantDate, validateTask } from "./planningValidation";

describe("validações do planejamento", () => {
  it("rejeita metas vazias", () => {
    expect(validateGoalText("   ")).toBe("Informe o texto da meta.");
    expect(validateGoalText("Estudar React")).toBeNull();
  });

  it("restringe datas importantes ao mês civil", () => {
    expect(validateImportantDate({ title: "Prova", date: "2026-08-30", priority: "HIGH" }, "2026-09").date).toBeTruthy();
    expect(validateImportantDate({ title: "Prova", date: "2026-09-01", priority: "HIGH" }, "2026-09")).toEqual({});
  });

  it("exige descrição e entrega, aceita entrega fora da semana", () => {
    const base = { title: "Projeto", description: "Implementar", dueDate: "2026-12-20", status: "PENDING" as const, priority: "MEDIUM" as const, weekStartDate: "2026-08-30" };
    expect(validateTask(base, "2026-09")).toEqual({});
    expect(validateTask({ ...base, description: "", dueDate: "" }, "2026-09")).toMatchObject({ description: expect.any(String), dueDate: expect.any(String) });
    expect(validateTask({ ...base, weekStartDate: "2026-08-23" }, "2026-09").weekStartDate).toBeTruthy();
  });
});
