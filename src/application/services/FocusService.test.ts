import { describe, expect, it } from "vitest";
import { FocusService } from "./FocusService";
import { EntityFactory, type Clock, type IdGenerator } from "@/domain/factories";
import type { FocusSessionRepository } from "@/application/repositories";
import type { FocusSession } from "@/domain/entities";
import type { EntityId, ISODateTime } from "@/domain/types";

class Repo implements FocusSessionRepository {
  records: FocusSession[] = [];
  async getById(id: EntityId) { return this.records.find(x => x.id === id) ?? null; }
  async save(entity: FocusSession) { this.records = [...this.records.filter(x => x.id !== entity.id), entity]; }
  async delete(id: EntityId) { this.records = this.records.filter(x => x.id !== id); }
  async listByPeriod(userId: EntityId, start: ISODateTime, end: ISODateTime) { return this.records.filter(x => x.userId === userId && x.startedAt >= start && x.startedAt <= end); }
}
const clock: Clock = { now: () => "2026-08-09T10:01:00.000Z" };
const ids: IdGenerator = { generate: () => "generated" };
const input = { completionId: "completion", mode: "STOPWATCH" as const, startedAt: "2026-08-09T10:00:00.000Z", endedAt: "2026-08-09T10:00:30.000Z", durationSeconds: 30, timeZone: "America/Sao_Paulo" };

describe("FocusService", () => {
  it("persiste uma conclusão apenas uma vez", async () => { const repo = new Repo(); const service = new FocusService(repo, new EntityFactory(ids, clock), clock, "user"); const first = await service.complete(input); const second = await service.complete(input); expect(second).toEqual(first); expect(repo.records).toHaveLength(1); });
  it("rejeita duração zerada e timezone inválido", async () => { const service = new FocusService(new Repo(), new EntityFactory(ids, clock), clock, "user"); await expect(service.complete({ ...input, durationSeconds: 0 })).rejects.toThrow(/pelo menos/); await expect(service.complete({ ...input, timeZone: "Invalid/Zone" })).rejects.toThrow(/Timezone/); });
});
