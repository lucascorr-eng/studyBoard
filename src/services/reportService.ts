import type { ReportOperations } from "@/application/services/ReportService";
import { getReportService } from "./applicationServices";

export const reportService: ReportOperations = {
  load: (...args) => getReportService().load(...args),
};
