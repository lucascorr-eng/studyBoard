# ADR 0005 — Cache, fila offline e idempotência

**Status:** aceito em 2026-08-09.

Após estabilização online e importação, snapshots e fila persistente serão particionados por usuário. Mutações terão ID idempotente gerado no cliente, retry exponencial limitado e tombstones para exclusões. Logout nunca exporá cache de outra conta e exigirá decisão explícita quando houver fila pendente. Os estados públicos serão `ONLINE`, `SYNCING`, `OFFLINE` e `ERROR`.
