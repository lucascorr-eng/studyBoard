# ADR 0004 — Importação de dados locais

**Status:** aceito em 2026-08-09.

A importação será explícita, inventariada, idempotente e retomável. Um plano persistido preservará IDs, registrará checkpoints por lote e reatribuirá apenas registros válidos ao usuário autenticado. Dados locais não serão alterados ou apagados antes da confirmação das contagens remotas. A chave legada `study-board:tasks` permanece excluída da importação automática.
