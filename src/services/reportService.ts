import { ReportService } from "@/application/services/ReportService";
import { LOCAL_USER_ID, repositories } from "./repositories";

export const reportService = new ReportService(repositories.focusSessions, LOCAL_USER_ID);
