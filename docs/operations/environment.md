# Ambientes e segredos

## Ambientes

Use projetos Supabase separados para local, preview/teste e produção. Preview jamais aponta para produção. Vercel deve receber somente valores `NEXT_PUBLIC_*` que sejam seguros no navegador.

| Variável | Escopo | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | navegador | URL do projeto do ambiente |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | navegador | chave anon/publishable protegida por RLS |
| `NEXT_PUBLIC_APP_ORIGIN` | navegador/servidor | origem canônica para callbacks |
| `NEXT_PUBLIC_APP_ENV` | navegador | identifica ambiente em mensagens operacionais |
| `NEXT_PUBLIC_SENTRY_DSN` | navegador | envio de erros sanitizados |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | CI | source maps e releases; nunca no cliente |
| `SUPABASE_DB_URL` | CI protegido | migrations e backup; nunca no Vercel/browser |
| `VERCEL_TOKEN` | CI protegido | promoção de deployment |
| `BACKUP_AWS_*`, `BACKUP_BUCKET`, `BACKUP_KMS_KEY_ID` | CI protegido | backup cifrado no bucket privado |

Configure esses segredos exclusivamente no GitHub Environment `production`, com aprovação manual. Rotacione tokens, chave de banco e credenciais de backup após incidente ou periodicamente.

## Observabilidade

Sentry é opcional em desenvolvimento e obrigatório antes de produção. O SDK envia somente erros sanitizados, ambiente e release: não envia cookies, tokens, cabeçalhos de autorização, identidade, payloads de dados, cache, fila ou conflitos. Configure alerta para erro não tratado novo em produção.
