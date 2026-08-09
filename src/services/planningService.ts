import { PlanningService } from "@/application/services/PlanningService";
import { EntityFactory, browserIdGenerator, systemClock } from "@/domain/factories";
import { LOCAL_USER_ID, repositories } from "./repositories";

export const planningService = new PlanningService(
  repositories,
  new EntityFactory(browserIdGenerator, systemClock),
  systemClock,
  LOCAL_USER_ID,
);
