import { create, type StateCreator } from "zustand";
import { createStore } from "zustand/vanilla";
import type { ChecklistOperations } from "@/application/services/ChecklistService";
import type { DailyChecklistItem } from "@/domain/entities";
import type { EntityId, ISODate } from "@/domain/types";
import { checklistService } from "@/services/checklistService";
import { isStaleApplicationRequest } from "@/services/applicationServices";

interface ChecklistState {
  loadedDate: ISODate | null;
  items: DailyChecklistItem[];
  isLoading: boolean;
  isCreating: boolean;
  loadError: string | null;
  mutationError: string | null;
  pendingIds: EntityId[];
}

interface ChecklistActions {
  loadDate: (date: ISODate) => Promise<void>;
  ensureDateLoaded: (date: ISODate) => Promise<void>;
  createItem: (date: ISODate, text: string) => Promise<void>;
  updateItemText: (id: EntityId, text: string) => Promise<void>;
  setItemCompleted: (id: EntityId, completed: boolean) => Promise<void>;
  deleteItem: (id: EntityId) => Promise<void>;
  clearMutationError: () => void;
}

export type ChecklistStore = ChecklistState & ChecklistActions;

const initialState: ChecklistState = {
  loadedDate: null,
  items: [],
  isLoading: false,
  isCreating: false,
  loadError: null,
  mutationError: null,
  pendingIds: [],
};

const messageFrom = (error: unknown) => error instanceof Error ? error.message : "Não foi possível concluir a operação.";

export const sortChecklistItems = (items: DailyChecklistItem[]) => [...items].sort((a, b) =>
  Number(b.completed) - Number(a.completed)
  || a.createdAt.localeCompare(b.createdAt)
  || a.id.localeCompare(b.id),
);

const createChecklistStateCreator = (service: ChecklistOperations): StateCreator<ChecklistStore> => {
  let requestId = 0;

  return (set, get) => ({
    ...initialState,
    loadDate: async (date) => {
      const currentRequest = ++requestId;
      set({ loadedDate: date, items: [], isLoading: true, loadError: null, mutationError: null });
      try {
        const items = await service.loadDate(date);
        if (currentRequest !== requestId || get().loadedDate !== date) return;
        set({ items: sortChecklistItems(items), isLoading: false });
      } catch (error) {
        if (isStaleApplicationRequest(error)) return;
        if (currentRequest !== requestId || get().loadedDate !== date) return;
        set({ isLoading: false, loadError: messageFrom(error) });
      }
    },
    ensureDateLoaded: async (date) => {
      const state = get();
      if (state.loadedDate === date && (state.isLoading || state.loadError === null)) return;
      await state.loadDate(date);
    },
    createItem: async (date, text) => {
      if (get().isCreating) return;
      set({ isCreating: true, mutationError: null });
      try {
        const item = await service.createItem(date, text);
        if (get().loadedDate === date) {
          set((state) => ({ items: sortChecklistItems([...state.items, item]) }));
        }
      } catch (error) {
        if (isStaleApplicationRequest(error)) return;
        set({ mutationError: messageFrom(error) });
        throw error;
      } finally {
        set({ isCreating: false });
      }
    },
    updateItemText: async (id, text) => {
      const state = get();
      const current = state.items.find((item) => item.id === id);
      if (!current || state.pendingIds.includes(id)) return;
      const sourceDate = state.loadedDate;
      const optimistic = { ...current, text: text.trim() };
      set((snapshot) => ({
        items: sortChecklistItems(snapshot.items.map((item) => item.id === id ? optimistic : item)),
        pendingIds: [...snapshot.pendingIds, id],
        mutationError: null,
      }));
      try {
        const updated = await service.updateItemText(id, text);
        if (get().loadedDate === sourceDate) set((snapshot) => ({ items: sortChecklistItems(snapshot.items.map((item) => item.id === id ? updated : item)) }));
      } catch (error) {
        if (isStaleApplicationRequest(error)) return;
        if (get().loadedDate === sourceDate) set((snapshot) => ({ items: sortChecklistItems(snapshot.items.map((item) => item.id === id ? current : item)), mutationError: messageFrom(error) }));
        throw error;
      } finally {
        set((snapshot) => ({ pendingIds: snapshot.pendingIds.filter((pending) => pending !== id) }));
      }
    },
    setItemCompleted: async (id, completed) => {
      const state = get();
      const current = state.items.find((item) => item.id === id);
      if (!current || current.completed === completed || state.pendingIds.includes(id)) return;
      const sourceDate = state.loadedDate;
      const optimistic = { ...current, completed };
      set((snapshot) => ({
        items: sortChecklistItems(snapshot.items.map((item) => item.id === id ? optimistic : item)),
        pendingIds: [...snapshot.pendingIds, id],
        mutationError: null,
      }));
      try {
        const updated = await service.setItemCompleted(id, completed);
        if (get().loadedDate === sourceDate) set((snapshot) => ({ items: sortChecklistItems(snapshot.items.map((item) => item.id === id ? updated : item)) }));
      } catch (error) {
        if (isStaleApplicationRequest(error)) return;
        if (get().loadedDate === sourceDate) set((snapshot) => ({ items: sortChecklistItems(snapshot.items.map((item) => item.id === id ? current : item)), mutationError: messageFrom(error) }));
        throw error;
      } finally {
        set((snapshot) => ({ pendingIds: snapshot.pendingIds.filter((pending) => pending !== id) }));
      }
    },
    deleteItem: async (id) => {
      const state = get();
      const current = state.items.find((item) => item.id === id);
      if (!current || state.pendingIds.includes(id)) return;
      const sourceDate = state.loadedDate;
      set((snapshot) => ({ items: snapshot.items.filter((item) => item.id !== id), pendingIds: [...snapshot.pendingIds, id], mutationError: null }));
      try {
        await service.deleteItem(id);
      } catch (error) {
        if (isStaleApplicationRequest(error)) return;
        if (get().loadedDate === sourceDate) set((snapshot) => ({ items: sortChecklistItems([...snapshot.items, current]), mutationError: messageFrom(error) }));
        throw error;
      } finally {
        set((snapshot) => ({ pendingIds: snapshot.pendingIds.filter((pending) => pending !== id) }));
      }
    },
    clearMutationError: () => set({ mutationError: null }),
  });
};

export const createChecklistStore = (service: ChecklistOperations) => createStore<ChecklistStore>(createChecklistStateCreator(service));
export const useChecklistStore = create<ChecklistStore>(createChecklistStateCreator(checklistService));
