import { describe, expect, it } from "vitest";
import { EntityFactory, type Clock, type IdGenerator } from "./factories";

describe("EntityFactory", () => {
  it("injeta id e relógio e normaliza a semana para domingo", () => {
    const ids: IdGenerator = { generate: () => "id-1" };
    const clock: Clock = { now: () => "2026-08-08T12:00:00.000Z" };
    const entity = new EntityFactory(ids, clock).task({ userId: "u1", title: "Teste", dueDate: "2026-08-20", weekStartDate: "2026-08-05", status: "PENDING", priority: "LOW" });
    expect(entity).toMatchObject({ id: "id-1", weekStartDate: "2026-08-02", createdAt: clock.now(), updatedAt: clock.now() });
  });
});
