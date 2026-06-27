import { create } from 'zustand';
import { ITask, CreateTaskInput, TaskStatus, isTaskArray } from '@/types/task';
import { readFromStorage, writeToStorage } from '@/services/storageService';
import { TASKS_STORAGE_KEY } from '@/constants/storageKeys';

interface TaskStore {
  tasks: ITask[];
  loadTasks: () => ITask[];
  addTask: (input: CreateTaskInput) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;
}

const persistTasks = (tasks: ITask[]): void => {
  writeToStorage(TASKS_STORAGE_KEY, tasks);
};

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],

  loadTasks: () => {
    const stored = readFromStorage<unknown>(TASKS_STORAGE_KEY, []);
    if (isTaskArray(stored)) {
      set({ tasks: stored });
      return stored;
    } else {
      // In case the structure is invalid or corrupted, fallback to empty array
      set({ tasks: [] });
      persistTasks([]);
      return [];
    }
  },

  addTask: (input) => {
    const newTask: ITask = {
      ...input,
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
      createdAt: new Date().toISOString(),
    };
    const updatedTasks = [...get().tasks, newTask];
    set({ tasks: updatedTasks });
    persistTasks(updatedTasks);
  },

  updateTaskStatus: (id, status) => {
    const updatedTasks = get().tasks.map((task) =>
      task.id === id ? { ...task, status } : task
    );
    set({ tasks: updatedTasks });
    persistTasks(updatedTasks);
  },

  deleteTask: (id) => {
    const updatedTasks = get().tasks.filter((task) => task.id !== id);
    set({ tasks: updatedTasks });
    persistTasks(updatedTasks);
  },
}));
