import { describe, expect, it } from "vitest";
import { createRepositories } from "@/infrastructure/repositories/LocalRepositories";
import { MemoryStorageDriver } from "@/infrastructure/storage/MemoryStorageDriver";
import { EntityFactory, type Clock, type IdGenerator } from "@/domain/factories";
import { ChecklistService } from "./ChecklistService";

const createFixture = () => {
  let sequence = 0;
  let currentTime = "2026-08-08T10:00:00.000Z";
  const ids: IdGenerator = { generate: () => `item-${++sequence}` };
  const clock: Clock = { now: () => currentTime };
  const repositories = createRepositories(new MemoryStorageDriver());
  const service = new ChecklistService(repositories, new EntityFactory(ids, clock), clock, "local-user");
  return { repositories, service, setTime: (value: string) => { currentTime = value; } };
};

describe("ChecklistService", () => {
  it("executa CRUD, normaliza texto e preserva registros por data", async () => {
    const { service, setTime } = createFixture();
    const first = await service.createItem("2026-08-08", "  Estudar React  ");
    await service.createItem("2026-08-09", "Outro dia");
    expect(await service.loadDate("2026-08-08")).toEqual([expect.objectContaining({ id: first.id, text: "Estudar React", completed: false })]);

    setTime("2026-08-08T11:00:00.000Z");
    const completed = await service.setItemCompleted(first.id, true);
    expect(completed).toMatchObject({ completed: true, createdAt: "2026-08-08T10:00:00.000Z", updatedAt: "2026-08-08T11:00:00.000Z" });
    expect(await service.setItemCompleted(first.id, false)).toMatchObject({ completed: false });
    expect(await service.updateItemText(first.id, "  Revisar React ")).toMatchObject({ text: "Revisar React" });
    await service.deleteItem(first.id);
    expect(await service.loadDate("2026-08-08")).toEqual([]);
    expect(await service.loadDate("2026-08-09")).toHaveLength(1);
  });

  it("valida data, texto e propriedade do usuário", async () => {
    const { repositories, service } = createFixture();
    await expect(service.createItem("2026-02-30", "Inválido")).rejects.toThrow("Data");
    await expect(service.createItem("2026-08-08", "   ")).rejects.toThrow("texto");
    await repositories.dailyChecklist.save({ id: "foreign", userId: "other-user", date: "2026-08-08", text: "Outro", completed: false, createdAt: "2026-08-08T10:00:00.000Z", updatedAt: "2026-08-08T10:00:00.000Z" });
    await expect(service.updateItemText("foreign", "Alterado")).rejects.toThrow("usuário atual");
    await expect(service.deleteItem("foreign")).rejects.toThrow("usuário atual");
  });

  it.each(["2024-02-29", "2026-12-31", "2027-01-01"])("aceita a data civil %s", async (date) => {
    const { service } = createFixture();
    await service.createItem(date, "Item");
    expect(await service.loadDate(date)).toHaveLength(1);
  });
});
