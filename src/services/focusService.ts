import type { FocusOperations } from "@/application/services/FocusService";
import { getFocusService } from "./applicationServices";

export const focusService: FocusOperations = {
  complete: (...args) => getFocusService().complete(...args),
  listByPeriod: (...args) => getFocusService().listByPeriod(...args),
};
