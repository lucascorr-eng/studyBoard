"use client";

import { useEffect, useMemo, useState } from "react";
import { AddDateModal } from "@/components/study-board/AddDateModal";
import type { ImportantDateFormValues, TaskFormValues } from "@/application/validation/planningValidation";
import type { ImportantDate, MonthlyGoal, Task } from "@/domain/entities";
import { getFirstDateInWeekForMonth } from "@/domain/calendarWeek";
import type { YearMonth } from "@/domain/types";
import { usePlanningStore } from "@/store/usePlanningStore";
import { useTemporalStore } from "@/store/useTemporalStore";
import { CalendarCard } from "./CalendarCard";
import { MetasCard } from "./MetasCard";
import { DatasCard } from "./DatasCard";
import { TasksTable } from "./TasksTable";
import { TaskFormModal } from "./TaskFormModal";
import { ConfirmDeleteDialog } from "./ConfirmDeleteDialog";

type DateModalState = { month: YearMonth; item: ImportantDate | null } | null;
type TaskModalState = { month: YearMonth; item: Task | null } | null;
type DeleteTarget = ({ kind: "goal"; item: MonthlyGoal } | { kind: "date"; item: ImportantDate } | { kind: "task"; item: Task }) & { month: YearMonth };

export function PlanningPage() {
  const selectedMonth = useTemporalStore((state) => state.selectedMonth);
  const selectedDate = useTemporalStore((state) => state.selectedDate);
  const selectedWeekStart = useTemporalStore((state) => state.selectedWeekStart);
  const goals = usePlanningStore((state) => state.goals);
  const importantDates = usePlanningStore((state) => state.importantDates);
  const tasks = usePlanningStore((state) => state.tasks);
  const isLoading = usePlanningStore((state) => state.isLoading);
  const loadError = usePlanningStore((state) => state.loadError);
  const pendingIds = usePlanningStore((state) => state.pendingIds);
  const loadMonth = usePlanningStore((state) => state.loadMonth);
  const ensureMonthLoaded = usePlanningStore((state) => state.ensureMonthLoaded);
  const createGoal = usePlanningStore((state) => state.createGoal);
  const updateGoal = usePlanningStore((state) => state.updateGoal);
  const deleteGoal = usePlanningStore((state) => state.deleteGoal);
  const createImportantDate = usePlanningStore((state) => state.createImportantDate);
  const updateImportantDate = usePlanningStore((state) => state.updateImportantDate);
  const deleteImportantDate = usePlanningStore((state) => state.deleteImportantDate);
  const createTask = usePlanningStore((state) => state.createTask);
  const updateTask = usePlanningStore((state) => state.updateTask);
  const deleteTask = usePlanningStore((state) => state.deleteTask);
  const [dateModal, setDateModal] = useState<DateModalState>(null);
  const [taskModal, setTaskModal] = useState<TaskModalState>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedMonth) void ensureMonthLoaded(selectedMonth);
  }, [ensureMonthLoaded, selectedMonth]);

  const defaultImportantDate = useMemo(() => {
    if (!selectedMonth || !selectedWeekStart) return null;
    if (selectedDate?.slice(0, 7) === selectedMonth) return selectedDate;
    return getFirstDateInWeekForMonth(selectedWeekStart, selectedMonth);
  }, [selectedDate, selectedMonth, selectedWeekStart]);

  const activeDateModal = dateModal?.month === selectedMonth ? dateModal : null;
  const activeTaskModal = taskModal?.month === selectedMonth ? taskModal : null;
  const activeDeleteTarget = deleteTarget?.month === selectedMonth ? deleteTarget : null;
  const deleteLabel = activeDeleteTarget?.kind === "goal" ? activeDeleteTarget.item.text : activeDeleteTarget?.item.title ?? "";
  const isDeleting = activeDeleteTarget ? pendingIds.includes(activeDeleteTarget.item.id) : false;

  const confirmDelete = async () => {
    if (!activeDeleteTarget || isDeleting) return;
    setDeleteError(null);
    try {
      if (activeDeleteTarget.kind === "goal") await deleteGoal(activeDeleteTarget.item.id);
      if (activeDeleteTarget.kind === "date") await deleteImportantDate(activeDeleteTarget.item.id);
      if (activeDeleteTarget.kind === "task") await deleteTask(activeDeleteTarget.item.id);
      setDeleteTarget(null);
    } catch (cause) { setDeleteError(cause instanceof Error ? cause.message : "Não foi possível excluir o item."); }
  };

  return (
    <>
      <main className="flex flex-1 flex-col gap-5 p-6">
        {loadError ? <div className="flex items-center justify-between rounded-md border border-danger/30 bg-red-50 px-4 py-3 text-sm text-danger" role="alert"><span>{loadError}</span><button type="button" disabled={!selectedMonth} onClick={() => selectedMonth && void loadMonth(selectedMonth)} className="font-semibold underline">Tentar novamente</button></div> : null}
        <div className="flex flex-col gap-5 xl:h-[410px] xl:flex-row xl:gap-6">
          <CalendarCard importantDates={importantDates} onAddDate={() => { if (selectedMonth) setDateModal({ month: selectedMonth, item: null }); }} />
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <MetasCard goals={goals} isLoading={isLoading} pendingIds={pendingIds} onCreate={async (text) => { if (!selectedMonth) throw new Error("O período ainda não foi carregado."); await createGoal(selectedMonth, text); }} onUpdate={updateGoal} onDelete={(item) => { if (!selectedMonth) return; setDeleteError(null); setDeleteTarget({ kind: "goal", item, month: selectedMonth }); }} />
            <DatasCard dates={importantDates} isLoading={isLoading} pendingIds={pendingIds} onEdit={(item) => selectedMonth && setDateModal({ month: selectedMonth, item })} onDelete={(item) => { if (!selectedMonth) return; setDeleteError(null); setDeleteTarget({ kind: "date", item, month: selectedMonth }); }} />
          </div>
        </div>
        <TasksTable tasks={tasks} isLoading={isLoading} pendingIds={pendingIds} onAddTask={() => { if (selectedMonth) setTaskModal({ month: selectedMonth, item: null }); }} onEdit={(item) => selectedMonth && setTaskModal({ month: selectedMonth, item })} onDelete={(item) => { if (!selectedMonth) return; setDeleteError(null); setDeleteTarget({ kind: "task", item, month: selectedMonth }); }} />
      </main>

      {activeDateModal && defaultImportantDate ? <AddDateModal isOpen month={activeDateModal.month} defaultDate={activeDateModal.item?.date ?? defaultImportantDate} initialValue={activeDateModal.item} onClose={() => setDateModal(null)} onSubmit={async (values: ImportantDateFormValues) => { if (selectedMonth !== activeDateModal.month) throw new Error("O mês foi alterado. Reabra o formulário."); if (activeDateModal.item) await updateImportantDate(activeDateModal.item.id, activeDateModal.month, values); else await createImportantDate(activeDateModal.month, values); setDateModal(null); }} /> : null}
      {activeTaskModal && selectedWeekStart ? <TaskFormModal isOpen month={activeTaskModal.month} defaultWeekStart={activeTaskModal.item?.weekStartDate ?? selectedWeekStart} initialValue={activeTaskModal.item} onClose={() => setTaskModal(null)} onSubmit={async (values: TaskFormValues) => { if (selectedMonth !== activeTaskModal.month) throw new Error("O mês foi alterado. Reabra o formulário."); if (activeTaskModal.item) await updateTask(activeTaskModal.item.id, activeTaskModal.month, values); else await createTask(activeTaskModal.month, values); setTaskModal(null); }} /> : null}
      <ConfirmDeleteDialog isOpen={Boolean(activeDeleteTarget)} label={deleteLabel} isDeleting={isDeleting} error={deleteError} onClose={() => { if (!isDeleting) setDeleteTarget(null); }} onConfirm={() => void confirmDelete()} />
    </>
  );
}
