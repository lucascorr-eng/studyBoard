// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { DailyChecklistItem } from "@/domain/entities";
import { DailyChecklist, formatChecklistDate } from "./DailyChecklist";

afterEach(cleanup);

const item: DailyChecklistItem = { id: "item-1", userId: "local-user", date: "2026-08-08", text: "Estudar React", completed: false, createdAt: "2026-08-08T10:00:00.000Z", updatedAt: "2026-08-08T10:00:00.000Z" };

const renderChecklist = (overrides: Partial<React.ComponentProps<typeof DailyChecklist>> = {}) => {
  const props: React.ComponentProps<typeof DailyChecklist> = {
    date: "2026-08-08", items: [item], isLoading: false, isCreating: false, loadError: null, mutationError: null, pendingIds: [],
    onRetry: vi.fn(), onClearError: vi.fn(), onCreate: vi.fn().mockResolvedValue(undefined), onToggle: vi.fn().mockResolvedValue(undefined), onEdit: vi.fn().mockResolvedValue(undefined), onDelete: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
  render(<DailyChecklist {...props} />);
  return props;
};

describe("DailyChecklist", () => {
  it("formata a data civil sem deslocamento de fuso e mostra dia vazio", () => {
    expect(formatChecklistDate("2024-02-29")).toBe("29 de fevereiro de 2024");
    renderChecklist({ date: "2027-01-01", items: [] });
    expect(screen.getByText("1 de janeiro de 2027")).toBeTruthy();
    expect(screen.getByText("Nenhum item para este dia")).toBeTruthy();
    expect(screen.getByText("0/0")).toBeTruthy();
  });

  it("cria item pelo teclado e limpa o campo somente após sucesso", async () => {
    const user = userEvent.setup();
    const props = renderChecklist({ items: [] });
    const input = screen.getByLabelText("Novo item do checklist") as HTMLInputElement;
    await user.type(input, "Revisar matéria{Enter}");
    expect(props.onCreate).toHaveBeenCalledWith("Revisar matéria");
    expect(input.value).toBe("");
  });

  it("conclui, edita inline e confirma exclusão", async () => {
    const user = userEvent.setup();
    const props = renderChecklist();
    await user.click(screen.getByRole("button", { name: "Concluir Estudar React" }));
    expect(props.onToggle).toHaveBeenCalledWith("item-1", true);

    await user.click(screen.getByRole("button", { name: "Editar Estudar React" }));
    const editInput = screen.getByLabelText("Editar item do checklist");
    await user.clear(editInput);
    await user.type(editInput, "Revisar React{Enter}");
    expect(props.onEdit).toHaveBeenCalledWith("item-1", "Revisar React");

    await user.click(screen.getByRole("button", { name: "Excluir Estudar React" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Excluir" }));
    expect(props.onDelete).toHaveBeenCalledWith("item-1");
  });
});
