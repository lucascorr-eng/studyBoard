import { create, type StateCreator } from "zustand";
import { createStore } from "zustand/vanilla";
import type { ImportantDateFormValues, TaskFormValues } from "@/application/validation/planningValidation";
import type { PlanningOperations } from "@/application/services/PlanningService";
import type { ImportantDate, MonthlyGoal, Task, TaskStatus } from "@/domain/entities";
import type { EntityId, YearMonth } from "@/domain/types";
import { planningService } from "@/services/planningService";
import { isStaleApplicationRequest } from "@/services/applicationServices";

interface PlanningState {
  loadedMonth: YearMonth | null;
  goals: MonthlyGoal[];
  importantDates: ImportantDate[];
  tasks: Task[];
  isLoading: boolean;
  loadError: string | null;
  taskMutationError: string | null;
  pendingIds: EntityId[];
}

interface PlanningActions {
  loadMonth: (month: YearMonth) => Promise<void>;
  ensureMonthLoaded: (month: YearMonth) => Promise<void>;
  createGoal: (month: YearMonth, text: string) => Promise<void>;
  updateGoal: (id: EntityId, changes: Partial<Pick<MonthlyGoal, "text" | "completed">>) => Promise<void>;
  deleteGoal: (id: EntityId) => Promise<void>;
  createImportantDate: (month: YearMonth, values: ImportantDateFormValues) => Promise<void>;
  updateImportantDate: (id: EntityId, month: YearMonth, values: ImportantDateFormValues) => Promise<void>;
  deleteImportantDate: (id: EntityId) => Promise<void>;
  createTask: (month: YearMonth, values: TaskFormValues) => Promise<void>;
  updateTask: (id: EntityId, month: YearMonth, values: TaskFormValues) => Promise<void>;
  updateTaskStatus: (id: EntityId, status: TaskStatus) => Promise<void>;
  deleteTask: (id: EntityId) => Promise<void>;
  clearTaskMutationError: () => void;
}

export type PlanningStore = PlanningState & PlanningActions;

const initialState: PlanningState = { loadedMonth: null, goals: [], importantDates: [], tasks: [], isLoading: false, loadError: null, taskMutationError: null, pendingIds: [] };
const messageFrom = (error: unknown) => error instanceof Error ? error.message : "Não foi possível concluir a operação.";
const sortGoals = (items: MonthlyGoal[]) => [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
const sortDates = (items: ImportantDate[]) => [...items].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt));
const sortTasks = (items: Task[]) => [...items].sort((a, b) => a.weekStartDate.localeCompare(b.weekStartDate) || a.dueDate.localeCompare(b.dueDate) || a.createdAt.localeCompare(b.createdAt));

const createPlanningStateCreator = (service: PlanningOperations): StateCreator<PlanningStore> => {
  let requestId = 0;
  const withPending = async (id: EntityId, set: (partial: Partial<PlanningState> | ((state: PlanningStore) => Partial<PlanningState>)) => void, action: () => Promise<void>) => {
    set((state) => ({ pendingIds: [...state.pendingIds, id] }));
    try { await action(); } finally { set((state) => ({ pendingIds: state.pendingIds.filter((pending) => pending !== id) })); }
  };

  return (set, get) => ({
    ...initialState,
    loadMonth: async (month) => {
      const currentRequest = ++requestId;
      set({ loadedMonth: month, goals: [], importantDates: [], tasks: [], isLoading: true, loadError: null });
      try {
        const snapshot = await service.loadMonth(month);
        if (currentRequest !== requestId) return;
        set({ goals: sortGoals(snapshot.goals), importantDates: sortDates(snapshot.importantDates), tasks: sortTasks(snapshot.tasks), isLoading: false });
      } catch (error) {
        if (isStaleApplicationRequest(error)) return;
        if (currentRequest !== requestId) return;
        set({ isLoading: false, loadError: messageFrom(error) });
      }
    },
    ensureMonthLoaded: async (month) => {
      const state = get();
      if (state.loadedMonth === month && (state.isLoading || state.loadError === null)) return;
      await state.loadMonth(month);
    },
    createGoal: async (month, text) => {
      const item = await service.createGoal(month, text);
      if (get().loadedMonth === month) set((state) => ({ goals: sortGoals([...state.goals, item]) }));
    },
    updateGoal: async (id, changes) => withPending(id, set, async () => {
      const item = await service.updateGoal(id, changes);
      set((state) => ({ goals: sortGoals(state.goals.map((goal) => goal.id === id ? item : goal)) }));
    }),
    deleteGoal: async (id) => withPending(id, set, async () => {
      await service.deleteGoal(id);
      set((state) => ({ goals: state.goals.filter((goal) => goal.id !== id) }));
    }),
    createImportantDate: async (month, values) => {
      const item = await service.createImportantDate(month, values);
      if (get().loadedMonth === month) set((state) => ({ importantDates: sortDates([...state.importantDates, item]) }));
    },
    updateImportantDate: async (id, month, values) => withPending(id, set, async () => {
      const item = await service.updateImportantDate(id, month, values);
      set((state) => ({ importantDates: sortDates(state.importantDates.map((date) => date.id === id ? item : date)) }));
    }),
    deleteImportantDate: async (id) => withPending(id, set, async () => {
      await service.deleteImportantDate(id);
      set((state) => ({ importantDates: state.importantDates.filter((date) => date.id !== id) }));
    }),
    createTask: async (month, values) => {
      const item = await service.createTask(month, values);
      if (get().loadedMonth === month) set((state) => ({ tasks: sortTasks([...state.tasks, item]) }));
    },
    updateTask: async (id, month, values) => withPending(id, set, async () => {
      const item = await service.updateTask(id, month, values);
      set((state) => ({ tasks: sortTasks(state.tasks.map((task) => task.id === id ? item : task)) }));
    }),
    updateTaskStatus: async (id, status) => {
      const state = get();
      const current = state.tasks.find((task) => task.id === id);
      if (!current || current.status === status || state.pendingIds.includes(id)) return;
      const sourceMonth = state.loadedMonth;
      set((snapshot) => ({
        tasks: snapshot.tasks.map((task) => task.id === id ? { ...task, status } : task),
        pendingIds: [...snapshot.pendingIds, id],
        taskMutationError: null,
      }));
      try {
        const updated = await service.updateTaskStatus(id, status);
        if (get().loadedMonth === sourceMonth) {
          set((snapshot) => ({ tasks: sortTasks(snapshot.tasks.map((task) => task.id === id ? updated : task)) }));
        }
      } catch (error) {
        if (isStaleApplicationRequest(error)) return;
        const message = messageFrom(error);
        if (get().loadedMonth === sourceMonth) {
          set((snapshot) => ({ tasks: sortTasks(snapshot.tasks.map((task) => task.id === id ? current : task)), taskMutationError: message }));
        }
        throw error;
      } finally {
        set((snapshot) => ({ pendingIds: snapshot.pendingIds.filter((pending) => pending !== id) }));
      }
    },
    deleteTask: async (id) => withPending(id, set, async () => {
      await service.deleteTask(id);
      set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) }));
    }),
    clearTaskMutationError: () => set({ taskMutationError: null }),
  });
};

export const createPlanningStore = (service: PlanningOperations) => createStore<PlanningStore>(createPlanningStateCreator(service));
export const usePlanningStore = create<PlanningStore>(createPlanningStateCreator(planningService));
