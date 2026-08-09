// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountSettingsPage } from "./AccountSettingsPage";

const mocks = vi.hoisted(() => ({
  signOut: vi.fn(), discard: vi.fn(), pending: vi.fn(), retry: vi.fn(), focus: vi.fn(), reset: vi.fn(),
}));

vi.mock("@/app/actions/auth", () => ({ signOutAction: mocks.signOut }));
vi.mock("@/store/resetApplicationState", () => ({ resetApplicationState: mocks.reset }));
vi.mock("@/services/applicationServices", () => ({
  getOfflineCoordinator: () => ({ discard: mocks.discard, pending: mocks.pending }),
  retryOfflineSync: mocks.retry,
  discardActiveFocusSnapshot: mocks.focus,
}));
vi.mock("./LocalDataImport", () => ({ LocalDataImport: () => null }));
vi.mock("./SettingsPage", () => ({ SettingsPage: () => null }));

const identity = { id: "account-a", email: "a@example.com", displayName: "Conta A", providers: ["email" as const], canResetPassword: true };

beforeEach(() => {
  mocks.pending.mockResolvedValue([{ id: "conflict-operation" }]);
  mocks.retry.mockResolvedValue(undefined);
  mocks.discard.mockResolvedValue(undefined);
  mocks.focus.mockResolvedValue(undefined);
  mocks.signOut.mockResolvedValue(undefined);
  vi.stubGlobal("confirm", vi.fn(() => true));
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

describe("AccountSettingsPage logout com conflito pendente", () => {
  it("mantém a fila privada ao sair sem sincronizar", async () => {
    const user = userEvent.setup();
    render(<AccountSettingsPage identity={identity} />);
    await user.click(screen.getByRole("button", { name: "Sair" }));
    await user.click(screen.getByRole("button", { name: "Manter fila e sair" }));
    await waitFor(() => expect(mocks.signOut).toHaveBeenCalled());
    expect(mocks.discard).not.toHaveBeenCalled();
  });

  it("não descarta a fila quando sincronizar e sair falha", async () => {
    const user = userEvent.setup();
    render(<AccountSettingsPage identity={identity} />);
    await user.click(screen.getByRole("button", { name: "Sair" }));
    await user.click(screen.getByRole("button", { name: "Sincronizar e sair" }));
    await waitFor(() => expect(mocks.retry).toHaveBeenCalled());
    expect(mocks.signOut).not.toHaveBeenCalled();
    expect(mocks.discard).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Manter fila e sair" })).toBeTruthy();
  });

  it("descarta somente após confirmação explícita", async () => {
    const user = userEvent.setup();
    render(<AccountSettingsPage identity={identity} />);
    await user.click(screen.getByRole("button", { name: "Sair" }));
    await user.click(screen.getByRole("button", { name: "Descartar e sair" }));
    await waitFor(() => expect(mocks.discard).toHaveBeenCalled());
    expect(window.confirm).toHaveBeenCalled();
    expect(mocks.signOut).toHaveBeenCalled();
  });
});
