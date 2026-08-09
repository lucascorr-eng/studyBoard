# Relatório — Gate 9.4: Importação local consentida

**Data:** 2026-08-09  
**Resultado:** APROVADO.  
**Etapa 9.5:** não iniciada.

## Entregas

- Inventário bruto, somente-leitura, dos namespaces funcionais `study-board:v1:*`, com hash SHA-256, fingerprints por registro, contagens, períodos e isolamento de registros inválidos.
- Plano persistido por `AuthIdentity.id`; a execução compara novamente o hash da origem e interrompe com `SOURCE_CHANGED` quando houver alteração após o consentimento.
- Fluxo explícito em Configurações: análise, cópia de segurança, confirmação, importação, retomada e resultado. Nenhuma análise é executada automaticamente no login ou nos fluxos remotos normais.
- Lotes de até 25 registros, checkpoints locais e invalidamento por troca de identidade já existente na composição de serviços.
- Migration preparada para runs, ledger de proveniência, RLS, índices e RPCs de lote/finalização. Não há alteração nas tabelas funcionais existentes.
- Legado `study-board:tasks` e snapshots operacionais permanecem fora da importação; dados locais não são apagados.

## Validações locais

- `npm.cmd run lint`: aprovado.
- `npm.cmd run test:run`: 108 testes aprovados em 31 arquivos.
- `npm.cmd run build`: aprovado.
- Testes novos cobrem inventário sem escrita, registros inválidos e interrupção do plano quando a origem é modificada.

## Validação remota

- `20260809100000_local_import_infrastructure.sql` e `20260809101000_fix_local_import_run_status.sql` aplicadas local e remotamente; históricos alinhados.
- pgTAP 9.4: **13/13** local e **13/13** remoto, incluindo execução real da RPC, associação a `auth.uid()`, checkpoint e repetição idempotente, sempre em transação com rollback.
- A regressão 9.1 passou localmente (24/24). No remoto, o teste preexistente encontrou registros residuais de identidades fixas no ambiente compartilhado; não houve alteração desses dados nesta etapa.
- O lint da CLI reporta incompatibilidades preexistentes nas funções da extensão pgTAP com a versão atual do Postgres; após a migration corretiva, não há achado referente aos objetos `public` da importação.

## Recomendação

**NÃO** iniciar a Etapa 9.5 sem autorização explícita separada. O Gate 9.4 está aprovado; a Etapa 9.5 permanece não iniciada por escopo.
