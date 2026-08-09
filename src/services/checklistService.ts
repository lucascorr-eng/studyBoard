import type { ChecklistOperations } from "@/application/services/ChecklistService";
import { getChecklistService } from "./applicationServices";

export const checklistService: ChecklistOperations = {
  loadDate: (...args) => getChecklistService().loadDate(...args),
  createItem: (...args) => getChecklistService().createItem(...args),
  updateItemText: (...args) => getChecklistService().updateItemText(...args),
  setItemCompleted: (...args) => getChecklistService().setItemCompleted(...args),
  deleteItem: (...args) => getChecklistService().deleteItem(...args),
};
