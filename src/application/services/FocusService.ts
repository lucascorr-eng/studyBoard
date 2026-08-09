import type { FocusSessionRepository } from "@/application/repositories";
import { EntityFactory, type Clock } from "@/domain/factories";
import { isIANATimeZone, type FocusMode, type FocusSession } from "@/domain/entities";
import type { EntityId, ISODateTime } from "@/domain/types";

export interface CompleteFocusInput { completionId: EntityId; mode: FocusMode; startedAt: ISODateTime; endedAt: ISODateTime; durationSeconds: number; timeZone: string }
export interface FocusOperations { complete(input: CompleteFocusInput): Promise<FocusSession>; listByPeriod(start: ISODateTime, end: ISODateTime): Promise<FocusSession[]> }

export class FocusService implements FocusOperations {
  constructor(private repo: FocusSessionRepository, private factory: EntityFactory, private clock: Clock, private userId: EntityId) {}
  async complete(input: CompleteFocusInput) {
    const existing = await this.repo.getById(input.completionId);
    if (existing) {
      if (existing.userId !== this.userId) throw new Error("Sessão pertence a outro usuário.");
      return existing;
    }
    if (input.durationSeconds < 1) throw new Error("Estude por pelo menos um segundo antes de concluir.");
    if (Date.parse(input.endedAt) < Date.parse(input.startedAt)) throw new Error("Período de foco inválido.");
    if (!isIANATimeZone(input.timeZone)) throw new Error("Timezone IANA inválido.");
    const now = this.clock.now();
    const session: FocusSession = { ...this.factory.focusSession({ userId: this.userId, mode: input.mode, startedAt: input.startedAt, endedAt: input.endedAt, durationSeconds: input.durationSeconds, timeZone: input.timeZone }), id: input.completionId, createdAt: now, updatedAt: now };
    await this.repo.save(session);
    return await this.repo.getById(session.id) ?? session;
  }
  listByPeriod(start: ISODateTime, end: ISODateTime) { return this.repo.listByPeriod(this.userId, start, end); }
}
