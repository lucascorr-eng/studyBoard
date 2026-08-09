import { describe, expect, it, vi } from "vitest";
import type { ChecklistOperations } from "@/application/services/ChecklistService";
import type { DailyChecklistItem } from "@/domain/entities";
import { createChecklistStore, sortChecklistItems } from "./useChecklistStore";

const item = (id: string, date = "2026-08-08", completed = false, createdAt = "2026-08-08T10:00:00.000Z"): DailyChecklistItem => ({ id, userId: "local-user", date, text: id, completed, createdAt, updatedAt: createdAt });

class FakeChecklistService implements ChecklistOperations {
  resolvers = new Map<string, (items: DailyChecklistItem[]) => void>();
  loadDate(date: string) { return new Promise<DailyChecklistItem[]>((resolve) => this.resolvers.set(date, resolve)); }
  async createItem(date: string, text: string) { return { ...item("created", date), text }; }
  async updateItemText(id: string, text: string) { return { ...item(id), text }; }
  async setItemCompleted(id: string, completed: boolean) { return { ...item(id), completed }; }
  async deleteItem(): Promise<void> {}
}

describe("useChecklistStore", () => {
  it("ignora resposta atrasada de outra data e recupera o dia anterior", async () => {
    const service = new FakeChecklistService();
    const store = createChecklistStore(service);
    const firstLoad = store.getState().loadDate("2026-08-08");
    const secondLoad = store.getState().loadDate("2026-08-09");
    service.resolvers.get("2026-08-09")?.([item("new", "2026-08-09")]);
    await secondLoad;
    service.resolvers.get("2026-08-08")?.([item("old")]);
    await firstLoad;
    expect(store.getState()).toMatchObject({ loadedDate: "2026-08-09", items: [expect.objectContaining({ id: "new" })] });

    const returnLoad = store.getState().loadDate("2026-08-08");
    service.resolvers.get("2026-08-08")?.([item("old")]);
    await returnLoad;
    expect(store.getState().items[0].id).toBe("old");
  });

  it("ordena concluídos primeiro e desempata por criação e ID", () => {
    expect(sortChecklistItems([item("b"), item("c", "2026-08-08", true), item("a")]).map(({ id }) => id)).toEqual(["c", "a", "b"]);
  });

  it("cria para a data carregada sem inserir resposta em outra data", async () => {
    const service = new FakeChecklistService();
    let resolveCreate!: (value: DailyChecklistItem) => void;
    service.createItem = vi.fn((_date: string, _text: string) => new Promise<DailyChecklistItem>((resolve) => { resolveCreate = resolve; }));
    const store = createChecklistStore(service);
    const loading = store.getState().loadDate("2026-08-08"); service.resolvers.get("2026-08-08")?.([]); await loading;
    const creating = store.getState().createItem("2026-08-08", "Novo");
    const changing = store.getState().loadDate("2026-08-09"); service.resolvers.get("2026-08-09")?.([]); await changing;
    resolveCreate({ ...item("created", "2026-08-08"), text: "Novo" }); await creating;
    expect(store.getState()).toMatchObject({ loadedDate: "2026-08-09", items: [] });
  });

  it("aplica toggle otimista, impede duplicidade e confirma persistência", async () => {
    const service = new FakeChecklistService();
    let resolveToggle!: (value: DailyChecklistItem) => void;
    service.setItemCompleted = vi.fn((_id: string, _completed: boolean) => new Promise<DailyChecklistItem>((resolve) => { resolveToggle = resolve; }));
    const store = createChecklistStore(service);
    const loading = store.getState().loadDate("2026-08-08"); service.resolvers.get("2026-08-08")?.([item("a")]); await loading;
    const toggling = store.getState().setItemCompleted("a", true);
    void store.getState().setItemCompleted("a", false);
    expect(store.getState()).toMatchObject({ items: [expect.objectContaining({ completed: true })], pendingIds: ["a"] });
    expect(service.setItemCompleted).toHaveBeenCalledTimes(1);
    resolveToggle(item("a", "2026-08-08", true)); await toggling;
    expect(store.getState().pendingIds).toEqual([]);
  });

  it("restaura edição e exclusão quando a persistência falha", async () => {
    const service = new FakeChecklistService();
    service.updateItemText = vi.fn().mockRejectedValue(new Error("Falha na edição"));
    service.deleteItem = vi.fn().mockRejectedValue(new Error("Falha na exclusão"));
    const store = createChecklistStore(service);
    const loading = store.getState().loadDate("2026-08-08"); service.resolvers.get("2026-08-08")?.([item("a")]); await loading;
    await expect(store.getState().updateItemText("a", "Alterado")).rejects.toThrow("Falha na edição");
    expect(store.getState().items[0].text).toBe("a");
    await expect(store.getState().deleteItem("a")).rejects.toThrow("Falha na exclusão");
    expect(store.getState()).toMatchObject({ items: [expect.objectContaining({ id: "a" })], pendingIds: [], mutationError: "Falha na exclusão" });
  });
});
