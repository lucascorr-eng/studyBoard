# Deploy e rollback

1. A branch de produção só pode receber alterações com o workflow `Quality` verde.
2. Crie um backup funcional recente e confirme o último ensaio de restore.
3. Dispare `Production release` com o SHA da revisão aprovada. O workflow valida a aplicação, executa smoke E2E contra a origem de produção, aplica migrations compatíveis e promove o build Vercel.
4. Execute smoke manual: login, uma leitura autenticada, uma escrita autorizada, RLS cruzada bloqueada e estado offline/reconexão.

## Rollback

Reverta a aplicação pelo deployment anterior da Vercel. Migrations devem ser expansivas e compatíveis; nunca execute rollback destrutivo automático do banco. Corrija banco com migration forward-fix. Se houver incidente de dados, siga `backup-and-restore.md` e preserve evidências antes de qualquer restauração.
