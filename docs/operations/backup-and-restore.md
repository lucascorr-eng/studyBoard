# Backup e recuperação

O workflow `Functional database backup` gera diariamente um dump do schema `public`, que contém as entidades funcionais, RLS, RPCs, ledger de sincronização e relações por `AuthIdentity.id`. O arquivo é compactado e enviado com SSE-KMS ao bucket privado. Mantenha 30 backups diários e 12 mensais por lifecycle policy do bucket.

## Ensaio mensal de restore

1. Crie um projeto Supabase isolado e vazio; nunca restaure primeiro em produção.
2. Baixe e decifre um backup; restaure schema e dados usando as ferramentas suportadas pelo Supabase/Postgres.
3. Aplique migrations posteriores, execute pgTAP, schema lint e testes de RLS com duas identidades de teste.
4. Confirme contagens, chaves, `user_id` e que dados de uma identidade continuam inacessíveis para outra.
5. Registre data, SHA do backup, responsável e resultado no registro operacional privado.

## Limitação conhecida de Supabase Auth

O dump funcional não é tratado como restauração integral das identidades gerenciadas por Supabase Auth. Quando a plataforma não disponibilizar processo seguro e suportado para preservar essas identidades, a recuperação cria/reconfigura Auth conforme o procedimento da plataforma e preserva os dados funcionais para reconciliação assistida. Isso pode exigir suporte ao usuário e impede a restauração automática de acesso. O risco é aceito para a primeira versão e deve ser reavaliado antes de escalar a operação.
