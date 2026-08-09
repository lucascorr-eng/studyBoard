import { LocalStorageDriver } from "@/infrastructure/storage/LocalStorageDriver";
import { createRepositories } from "@/infrastructure/repositories/LocalRepositories";

// Mantido exclusivamente para a importação explícita da Etapa 9.4.
// Os fluxos autenticados da Etapa 9.3 não selecionam estes repositórios.
export const createLocalRepositories = () => createRepositories(new LocalStorageDriver());
