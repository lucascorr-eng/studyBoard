import { LocalStorageDriver } from "@/infrastructure/storage/LocalStorageDriver";
import { createRepositories } from "@/infrastructure/repositories/LocalRepositories";

export const LOCAL_USER_ID = "local-user";
export const repositories = createRepositories(new LocalStorageDriver());
