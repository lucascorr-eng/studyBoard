# Relatório — Gate 9.5: Offline e sincronização

**Status:** concluído e aprovado em 2026-08-09. A Etapa 10 e qualquer conta Demo permanecem fora do escopo desta entrega.

## Entregas implementadas

- Cache local por identidade para as consultas já realizadas e fila FIFO persistida para mutações que falham por indisponibilidade transitória.
- Repositórios sincronizados compostos acima dos repositórios Supabase existentes, sem alterar seus contratos, componentes ou stores para acesso direto ao SDK.
- Estados públicos `ONLINE`, `SYNCING`, `OFFLINE` e `ERROR`, com indicação textual no shell e tentativa de sincronização ao recuperar conectividade.
- Migration `20260809110000_offline_sync_operations.sql` com ledger idempotente, RLS forçada, índice por usuário e RPC `security invoker`.
- Subetapa 9.5-A concluída pelas migrations `20260809111000_transactional_sync_rpc.sql` e `20260809111100_sync_operation_actions.sql`: a RPC `apply_sync_operation` aplica create/update/delete nas seis coleções, compara `baseUpdatedAt`, registra APPLIED/CONFLICT/REMOTE_DELETED e devolve DUPLICATE sem repetir efeitos.
- Subetapa 9.5-B concluída: toda mutação das seis coleções entra na fila antes do primeiro envio e o replay usa exclusivamente `apply_sync_operation`; APPLIED/DUPLICATE concluem a operação, enquanto CONFLICT/REMOTE_DELETED preservam fila e versões para resolução posterior.
- O coordenador descarta respostas obsoletas após logout/troca de identidade, mantendo a operação persistida somente no namespace da conta original. Perda da resposta após commit é retomada com o mesmo `operationId`.
- Subetapa 9.5-C implementada: a central acessível apresenta entidade, ação e versões base/local/remota em campos legíveis; decisões nunca fazem merge automático.
- “Manter remoto” descarta a intenção local e atualiza o cache; “Aplicar minha versão” cria uma nova operação baseada na versão remota; `REMOTE_DELETED` permite descarte e, nas coleções compatíveis, recriação com novos `operationId` e ID de entidade.
- Conflitos permanecem no namespace da identidade original, são desmontados na troca de conta e seguem FIFO. As três modalidades de logout preservam a política aprovada.

## Validações executadas

- pgTAP completo: 63/63 local e 63/63 remoto, incluindo 9.1, 9.4, 9.5 e 9.5-A; RLS cruzada aprovada nos dois ambientes.
- Lint do schema `public` sem erros local e remoto.
- Vitest completo: 137/137; lint e build aprovados; `npm audit --audit-level=high`: 0 vulnerabilidades.
- Testes focados da 9.5-B: 12/12 aprovados para replay RPC, idempotência após perda de resposta, FIFO, backoff, conflitos, troca de conta e ausência de mutação direta pelos repositórios remotos.
- Testes da 9.5-C cobrem edição/edição, delete/edição, edição/delete, manutenção remota, nova operação local, recriação, repetição, perda de rede, múltiplos conflitos, isolamento, logout, teclado, loading e erro.
- Revisão visual aprovada em 1440×1100 e 500×1200 após correção de contraste no tema escuro e overflow móvel; foco, `dialog`, `aria-live`, teclado e bloqueio durante resolução foram revisados.

## Pendências do Gate

- Nenhuma pendência da Etapa 9.5.
- Security Advisor remoto confirmado sem novos alertas acionáveis. A eventual advertência `Leaked Password Protection Disabled` permanece aceita e documentada como limitação do plano Supabase Free.

## Recomendação

**Gate 9.5 aprovado.** A Etapa 9 está concluída. A Etapa 10 pode ser planejada quando houver autorização explícita, mas não foi iniciada automaticamente.
