import { ChecklistService } from "@/application/services/ChecklistService";
import { EntityFactory, browserIdGenerator, systemClock } from "@/domain/factories";
import { LOCAL_USER_ID, repositories } from "./repositories";

export const checklistService = new ChecklistService(
  repositories,
  new EntityFactory(browserIdGenerator, systemClock),
  systemClock,
  LOCAL_USER_ID,
);
