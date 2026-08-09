import { describe, expect, it } from "vitest";
import { PreferencesService } from "./PreferencesService";
import type { UserPreferencesRepository } from "@/application/repositories";
import type { UserPreferences } from "@/domain/entities";

class Repo implements UserPreferencesRepository {
  value: UserPreferences | null = null;
  fail = false;
  async getByUserId() { if (this.fail) throw new Error("falha de leitura"); return this.value; }
  async save(value: UserPreferences) { if (this.fail) throw new Error("falha de escrita"); this.value = value; }
  async deleteByUserId() { this.value = null; }
}
const valid = { displayName: " Lucas ", theme: "SYSTEM" as const, dailyFocusGoalMinutes: 120, pomodoroWorkMinutes: 25, pomodoroShortBreakMinutes: 5, pomodoroLongBreakMinutes: 15, pomodoroLongBreakEvery: 4, timeZone: "America/Sao_Paulo" };
const service = (repo = new Repo()) => ({ repo, instance: new PreferencesService(repo, { now: () => "2026-08-09T12:00:00.000Z" }, "local-user") });

describe("PreferencesService", () => {
  it("carrega defaults completos quando não há registro", async () => { const { instance } = service(); expect(await instance.load("America/Sao_Paulo")).toMatchObject({ displayName: "Estudante", dailyFocusGoalMinutes: 120, pomodoroLongBreakEvery: 4, timeZone: "America/Sao_Paulo" }); });
  it("normaliza o nome e persiste valores válidos", async () => { const { instance, repo } = service(); await instance.save(valid); expect(repo.value).toMatchObject({ displayName: "Lucas", userId: "local-user" }); });
  it.each([["dailyFocusGoalMinutes",0],["dailyFocusGoalMinutes",1441],["pomodoroWorkMinutes",181],["pomodoroShortBreakMinutes",61],["pomodoroLongBreakMinutes",61],["pomodoroLongBreakEvery",13]])("rejeita limite inválido em %s", async (key, value) => { const { instance } = service(); await expect(instance.save({ ...valid, [key]: value })).rejects.toThrow(); });
  it("rejeita nome vazio e timezone inválido", async () => { const { instance } = service(); await expect(instance.save({ ...valid, displayName: " " })).rejects.toThrow(); await expect(instance.save({ ...valid, timeZone: "UTC-3" })).rejects.toThrow(); });
  it("propaga falha de persistência sem substituir o registro", async () => { const { instance, repo } = service(); repo.fail = true; await expect(instance.save(valid)).rejects.toThrow("falha de escrita"); expect(repo.value).toBeNull(); });
});
