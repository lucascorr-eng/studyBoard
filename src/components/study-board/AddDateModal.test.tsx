// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AddDateModal } from "./AddDateModal";

afterEach(cleanup);

describe("AddDateModal", () => {
  it("uses the synchronized date and submits a valid important date", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(
      <AddDateModal
        isOpen
        month="2026-09"
        defaultDate="2026-09-01"
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    expect((screen.getByLabelText("Data") as HTMLInputElement).value).toBe("2026-09-01");
    await user.type(screen.getByLabelText("Nome da Atividade"), "Prova final");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: "Prova final",
      date: "2026-09-01",
      priority: "HIGH",
    });
  });

  it("rejects a date outside the selected month", async () => {
    render(
      <AddDateModal
        isOpen
        month="2026-09"
        defaultDate="2026-09-01"
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("Data"), { target: { value: "2026-08-31" } });
    fireEvent.change(screen.getByLabelText("Nome da Atividade"), { target: { value: "Prova" } });
    fireEvent.submit(screen.getByRole("button", { name: "Salvar" }).closest("form")!);

    expect(await screen.findByText("A data deve pertencer ao mês selecionado.")).toBeTruthy();
  });
});
