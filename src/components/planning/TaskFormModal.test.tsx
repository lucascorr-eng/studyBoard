// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TaskFormModal } from "./TaskFormModal";

afterEach(cleanup);

describe("TaskFormModal", () => {
  it("lists the official weeks and accepts a due date outside the chosen week", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(
      <TaskFormModal
        isOpen
        month="2026-09"
        defaultWeekStart="2026-08-30"
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    expect(screen.getByRole("option", { name: "Semana 1 · 30 ago – 05 set" })).toBeTruthy();
    await user.type(screen.getByLabelText("Nome da Tarefa"), "Revisar conteúdo");
    await user.type(screen.getByLabelText("Descrição da Tarefa"), "Revisão dos capítulos");
    fireEvent.change(screen.getByLabelText("Data Final"), { target: { value: "2026-10-10" } });
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      title: "Revisar conteúdo",
      dueDate: "2026-10-10",
      weekStartDate: "2026-08-30",
    }));
  });

  it("requires title, description and due date", () => {
    render(
      <TaskFormModal
        isOpen
        month="2026-09"
        defaultWeekStart="2026-08-30"
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    fireEvent.submit(screen.getByRole("button", { name: "Salvar" }).closest("form")!);

    expect(screen.getByText("Informe o título da tarefa.")).toBeTruthy();
    expect(screen.getByText("Informe a descrição da tarefa.")).toBeTruthy();
    expect(screen.getByText("Informe uma data de entrega válida.")).toBeTruthy();
  });
});
