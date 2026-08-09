import type { PlanningOperations } from "@/application/services/PlanningService";
import { getPlanningService } from "./applicationServices";

export const planningService: PlanningOperations = {
  loadMonth: (...args) => getPlanningService().loadMonth(...args),
  createGoal: (...args) => getPlanningService().createGoal(...args),
  updateGoal: (...args) => getPlanningService().updateGoal(...args),
  deleteGoal: (...args) => getPlanningService().deleteGoal(...args),
  createImportantDate: (...args) => getPlanningService().createImportantDate(...args),
  updateImportantDate: (...args) => getPlanningService().updateImportantDate(...args),
  deleteImportantDate: (...args) => getPlanningService().deleteImportantDate(...args),
  createTask: (...args) => getPlanningService().createTask(...args),
  updateTask: (...args) => getPlanningService().updateTask(...args),
  updateTaskStatus: (...args) => getPlanningService().updateTaskStatus(...args),
  deleteTask: (...args) => getPlanningService().deleteTask(...args),
};
