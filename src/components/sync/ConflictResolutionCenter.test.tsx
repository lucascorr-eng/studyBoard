// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStorageDriver } from "@/infrastructure/storage/MemoryStorageDriver";
import { OfflineCoordinator, type PendingOperation, type SyncRpcGateway, type SyncRpcResult } from "@/infrastructure/sync/OfflineCoordinator";
import { ConflictResolutionCenter } from "./ConflictResolutionCenter";

const entityId = "11111111-1111-4111-8111-111111111111";
const base = { id: entityId, title: "Título original", status: "PENDING", updatedAt: "2026-08-09T12:00:00.000Z" };
const local = { ...base, title: "Minha alteração" };
const remote = { ...base, title: "Alteração remota", updatedAt: "2026-08-09T13:00:00.000Z" };
const draft = { entityType: "tasks" as const, entityId, action: "update" as const, baseUpdatedAt: base.updatedAt, base, payload: local };

async function withConflict(status: "CONFLICT" | "REMOTE_DELETED" = "CONFLICT") {
  const gateway: SyncRpcGateway = { apply: vi.fn(async (operation) => ({ status, operationId: operation.id, base, local, remote: status === "CONFLICT" ? remote : null })) };
  const coordinator = new OfflineCoordinator(new MemoryStorageDriver(), "account-a", gateway);
  await coordinator.submit(draft);
  return { coordinator, gateway };
}

beforeEach(() => { vi.stubGlobal("confirm", vi.fn(() => true)); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("ConflictResolutionCenter", () => {
  it("apresenta coleção, ação e versões legíveis sem JSON bruto", async () => {
    const user = userEvent.setup();
    const { coordinator } = await withConflict();
    render(<ConflictResolutionCenter coordinator={coordinator} />);
    await user.click(await screen.findByRole("button", { name: "Resolver 1 conflito pendente" }));

    expect(screen.getByRole("dialog", { name: "Resolver conflitos de sincronização" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Tarefa/ })).toBeTruthy();
    expect(screen.getByText("Edição")).toBeTruthy();
    expect(screen.getByText("Título original")).toBeTruthy();
    expect(screen.getByText("Minha alteração")).toBeTruthy();
    expect(screen.getByText("Alteração remota")).toBeTruthy();
    expect(screen.queryByText(JSON.stringify(remote))).toBeNull();
  });

  it("mantém remoto somente após confirmação e anuncia a resolução", async () => {
    const user = userEvent.setup();
    const { coordinator } = await withConflict();
    render(<ConflictResolutionCenter coordinator={coordinator} />);
    await user.click(await screen.findByRole("button", { name: "Resolver 1 conflito pendente" }));
    await user.click(screen.getByRole("button", { name: "Manter versão remota" }));

    expect(window.confirm).toHaveBeenCalled();
    expect(await screen.findByText("Todos os conflitos foram resolvidos.")).toBeTruthy();
    expect(screen.getByText("Alteração local descartada. O estado remoto foi mantido.")).toBeTruthy();
  });

  it("mostra loading e cria nova operação ao aplicar a versão local", async () => {
    const user = userEvent.setup();
    let release!: (result: SyncRpcResult) => void;
    let calls = 0;
    let replacement!: PendingOperation;
    const gateway: SyncRpcGateway = { apply: vi.fn(async (operation: PendingOperation): Promise<SyncRpcResult> => {
      calls += 1;
      if (calls === 1) return { status: "CONFLICT", operationId: operation.id, base, local, remote };
      replacement = operation;
      return new Promise<SyncRpcResult>((resolve) => { release = resolve; });
    }) };
    const coordinator = new OfflineCoordinator(new MemoryStorageDriver(), "account-a", gateway);
    await coordinator.submit(draft);
    const [original] = await coordinator.conflicts();
    render(<ConflictResolutionCenter coordinator={coordinator} />);
    await user.click(await screen.findByRole("button", { name: "Resolver 1 conflito pendente" }));
    await user.click(screen.getByRole("button", { name: "Aplicar minha versão" }));

    expect(await screen.findByText("Registrando decisão…")).toBeTruthy();
    await waitFor(() => expect(replacement).toBeDefined());
    expect(replacement.id).not.toBe(original.operationId);
    expect(replacement.base).toEqual(remote);
    release({ status: "APPLIED", operationId: replacement.id, record: local });
    expect(await screen.findByText("Todos os conflitos foram resolvidos.")).toBeTruthy();
  });

  it("explica remoção remota e permite recriação segura", async () => {
    const user = userEvent.setup();
    const { coordinator } = await withConflict("REMOTE_DELETED");
    vi.spyOn(coordinator, "recreate").mockResolvedValue("new-operation");
    render(<ConflictResolutionCenter coordinator={coordinator} />);
    await user.click(await screen.findByRole("button", { name: "Resolver 1 conflito pendente" }));

    expect(screen.getByText("O registro não existe mais no servidor.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Recriar como novo" }));
    expect(coordinator.recreate).toHaveBeenCalled();
    expect(await screen.findByText("Recriação registrada com um novo identificador.")).toBeTruthy();
  });

  it("desmonta o conflito ao trocar de conta e suporta navegação por teclado", async () => {
    const user = userEvent.setup();
    const { coordinator: accountA } = await withConflict();
    const accountB = new OfflineCoordinator(new MemoryStorageDriver(), "account-b", { apply: vi.fn() });
    const view = render(<ConflictResolutionCenter coordinator={accountA} />);
    const trigger = await screen.findByRole("button", { name: "Resolver 1 conflito pendente" });
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(screen.getByRole("dialog"));
    await user.keyboard("{Tab}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Fechar conflitos" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();

    view.rerender(<ConflictResolutionCenter coordinator={accountB} />);
    await waitFor(() => expect(screen.queryByRole("button", { name: /Resolver/ })).toBeNull());
  });

  it("mantém erro recuperável quando a decisão falha", async () => {
    const user = userEvent.setup();
    const { coordinator } = await withConflict();
    vi.spyOn(coordinator, "applyLocal").mockRejectedValue(new Error("offline"));
    render(<ConflictResolutionCenter coordinator={coordinator} />);
    await user.click(await screen.findByRole("button", { name: "Resolver 1 conflito pendente" }));
    await user.click(screen.getByRole("button", { name: "Aplicar minha versão" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Não foi possível registrar a decisão. Tente novamente.");
    expect((screen.getByRole("button", { name: "Aplicar minha versão" }) as HTMLButtonElement).disabled).toBe(false);
  });
});
