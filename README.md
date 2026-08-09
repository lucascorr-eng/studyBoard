# Study Board

Aplicação pessoal de planejamento, checklist, foco e relatórios. Os dados autenticados usam Supabase com RLS; sincronização offline e conflitos são isolados por identidade.

## Desenvolvimento

1. Copie `.env.example` para `.env.local` e configure um projeto Supabase local ou de teste.
2. Inicie o stack: `npx supabase start`.
3. Aplique migrations: `npx supabase db reset --local`.
4. Execute `npm run dev`.

Validações: `npm run lint`, `npm run test:run`, `npx supabase test db --local`, `npm run build`, `npm audit --audit-level=high` e `npm run test:e2e`.

Operação e release: [ambientes](docs/operations/environment.md), [deploy/rollback](docs/operations/deploy-and-rollback.md) e [backup/restore](docs/operations/backup-and-restore.md).
