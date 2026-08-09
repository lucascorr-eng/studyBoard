"use client";

import { useEffect, useState } from "react";
import type { TaskFormValues } from "@/application/validation/planningValidation";
import type { Task } from "@/domain/entities";
import type { ISODate, YearMonth } from "@/domain/types";
import { ConfirmDeleteDialog } from "@/components/planning/ConfirmDeleteDialog";
import { TaskFormModal } from "@/components/planning/TaskFormModal";
import { usePlanningStore } from "@/store/usePlanningStore";
import { useChecklistStore } from "@/store/useChecklistStore";
import { useTemporalStore } from "@/store/useTemporalStore";
import { KanbanBoard } from "./KanbanBoard";
import { DailyChecklist } from "./DailyChecklist";
import { CalendarSection } from "./CalendarSection";
import { MonthlyTasks } from "./MonthlyTasks";

type TaskModalState = { month: YearMonth; weekStart: ISODate; item: Task | null } | null;
type DeleteState = { month: YearMonth; weekStart: ISODate; item: Task } | null;

export function StudyBoard() {
  const selectedMonth = useTemporalStore((state) => state.selectedMonth);
  const selectedWeekStart = useTemporalStore((state) => state.selectedWeekStart);
  const selectedDate = useTemporalStore((state) => state.selectedDate);
  const previousWeek = useTemporalStore((state) => state.previousWeek);
  const nextWeek = useTemporalStore((state) => state.nextWeek);
  const tasks = usePlanningStore((state) => state.tasks);
  const importantDates = usePlanningStore((state) => state.importantDates);
  const loadedMonth = usePlanningStore((state) => state.loadedMonth);
  const isLoading = usePlanningStore((state) => state.isLoading);
  const loadError = usePlanningStore((state) => state.loadError);
  const taskMutationError = usePlanningStore((state) => state.taskMutationError);
  const pendingIds = usePlanningStore((state) => state.pendingIds);
  const loadMonth = usePlanningStore((state) => state.loadMonth);
  const ensureMonthLoaded = usePlanningStore((state) => state.ensureMonthLoaded);
  const createTask = usePlanningStore((state) => state.createTask);
  const updateTask = usePlanningStore((state) => state.updateTask);
  const updateTaskStatus = usePlanningStore((state) => state.updateTaskStatus);
  const deleteTask = usePlanningStore((state) => state.deleteTask);
  const clearTaskMutationError = usePlanningStore((state) => state.clearTaskMutationError);
  const [taskModal, setTaskModal] = useState<TaskModalState>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const checklistItems = useChecklistStore((state) => state.items);
  const checklistDate = useChecklistStore((state) => state.loadedDate);
  const checklistLoading = useChecklistStore((state) => state.isLoading);
  const checklistCreating = useChecklistStore((state) => state.isCreating);
  const checklistLoadError = useChecklistStore((state) => state.loadError);
  const checklistMutationError = useChecklistStore((state) => state.mutationError);
  const checklistPendingIds = useChecklistStore((state) => state.pendingIds);
  const loadChecklistDate = useChecklistStore((state) => state.loadDate);
  const ensureChecklistDateLoaded = useChecklistStore((state) => state.ensureDateLoaded);
  const createChecklistItem = useChecklistStore((state) => state.createItem);
  const updateChecklistItemText = useChecklistStore((state) => state.updateItemText);
  const setChecklistItemCompleted = useChecklistStore((state) => state.setItemCompleted);
  const deleteChecklistItem = useChecklistStore((state) => state.deleteItem);
  const clearChecklistMutationError = useChecklistStore((state) => state.clearMutationError);

  useEffect(() => { if (selectedMonth) void ensureMonthLoaded(selectedMonth); }, [ensureMonthLoaded, selectedMonth]);
  useEffect(() => { if (selectedDate) void ensureChecklistDateLoaded(selectedDate); }, [ensureChecklistDateLoaded, selectedDate]);

  const hasCurrentMonth = loadedMonth === selectedMonth;
  const currentTasks = hasCurrentMonth ? tasks : [];
  const currentDates = hasCurrentMonth ? importantDates : [];
  const activeTaskModal = taskModal?.month === selectedMonth && taskModal.weekStart === selectedWeekStart ? taskModal : null;
  const activeDeleteTarget = deleteTarget?.month === selectedMonth && deleteTarget.weekStart === selectedWeekStart ? deleteTarget : null;
  const deleting = activeDeleteTarget ? pendingIds.includes(activeDeleteTarget.item.id) : false;

  const openNewTask = () => { if (selectedMonth && selectedWeekStart) setTaskModal({ month: selectedMonth, weekStart: selectedWeekStart, item: null }); };
  const openEditTask = (item: Task) => { if (selectedMonth && selectedWeekStart) setTaskModal({ month: selectedMonth, weekStart: selectedWeekStart, item }); };
  const requestDelete = (item: Task) => { if (selectedMonth && selectedWeekStart) { setDeleteError(null); setDeleteTarget({ month: selectedMonth, weekStart: selectedWeekStart, item }); } };
  const confirmDelete = async () => {
    if (!activeDeleteTarget || deleting) return;
    setDeleteError(null);
    try { await deleteTask(activeDeleteTarget.item.id); setDeleteTarget(null); }
    catch (error) { setDeleteError(error instanceof Error ? error.message : "Não foi possível excluir a tarefa."); }
  };

  return (
    <>
      <main className="flex min-h-[500px] flex-col gap-4 px-4 py-4 sm:gap-6 sm:px-6 sm:py-6 xl:flex-row">
        <KanbanBoard tasks={currentTasks} weekStart={selectedWeekStart} isLoading={isLoading || !hasCurrentMonth} loadError={loadError} mutationError={taskMutationError} pendingIds={pendingIds} onPreviousWeek={previousWeek} onNextWeek={nextWeek} onRetry={() => { if (selectedMonth) void loadMonth(selectedMonth); }} onDismissError={clearTaskMutationError} onAddTask={openNewTask} onEditTask={openEditTask} onDeleteTask={requestDelete} onStatusChange={updateTaskStatus} />
        <DailyChecklist date={selectedDate} items={checklistDate === selectedDate ? checklistItems : []} isLoading={checklistLoading || checklistDate !== selectedDate} isCreating={checklistCreating} loadError={checklistDate === selectedDate ? checklistLoadError : null} mutationError={checklistMutationError} pendingIds={checklistPendingIds} onRetry={() => { if (selectedDate) void loadChecklistDate(selectedDate); }} onClearError={clearChecklistMutationError} onCreate={async (text) => { if (!selectedDate) throw new Error("Selecione uma data para o checklist."); await createChecklistItem(selectedDate, text); }} onToggle={setChecklistItemCompleted} onEdit={updateChecklistItemText} onDelete={deleteChecklistItem} />
      </main>
      <section className="flex flex-col gap-3 px-4 pb-4 sm:px-6 sm:pb-6 xl:h-[240px] xl:flex-row"><CalendarSection /><MonthlyTasks tasks={currentTasks} importantDates={currentDates} isLoading={isLoading || !hasCurrentMonth} /></section>
      {activeTaskModal ? <TaskFormModal isOpen month={activeTaskModal.month} defaultWeekStart={activeTaskModal.item?.weekStartDate ?? activeTaskModal.weekStart} initialValue={activeTaskModal.item} onClose={() => setTaskModal(null)} onSubmit={async (values: TaskFormValues) => { if (selectedMonth !== activeTaskModal.month || selectedWeekStart !== activeTaskModal.weekStart) throw new Error("O período foi alterado. Reabra o formulário."); if (activeTaskModal.item) await updateTask(activeTaskModal.item.id, activeTaskModal.month, values); else await createTask(activeTaskModal.month, values); setTaskModal(null); }} /> : null}
      <ConfirmDeleteDialog isOpen={Boolean(activeDeleteTarget)} label={activeDeleteTarget?.item.title ?? ""} isDeleting={deleting} error={deleteError} onClose={() => { if (!deleting) setDeleteTarget(null); }} onConfirm={() => void confirmDelete()} />
    </>
  );
}
