import { PreferencesService } from "@/application/services/PreferencesService";
import { systemClock } from "@/domain/factories";
import { LOCAL_USER_ID, repositories } from "./repositories";

export const preferencesService = new PreferencesService(repositories.userPreferences, systemClock, LOCAL_USER_ID);
