import type { PreferencesOperations } from "@/application/services/PreferencesService";
import { getPreferencesService } from "./applicationServices";

export const preferencesService: PreferencesOperations = {
  load: (...args) => getPreferencesService().load(...args),
  save: (...args) => getPreferencesService().save(...args),
};
