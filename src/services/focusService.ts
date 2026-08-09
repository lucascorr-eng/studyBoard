import { FocusService } from "@/application/services/FocusService";
import { browserIdGenerator, EntityFactory, systemClock } from "@/domain/factories";
import { repositories, LOCAL_USER_ID } from "./repositories";
export const focusService = new FocusService(repositories.focusSessions, new EntityFactory(browserIdGenerator, systemClock), systemClock, LOCAL_USER_ID);
