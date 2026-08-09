# Supabase local — Etapa 9.1

Pré-requisitos: Docker e Supabase CLI. Nenhuma chave `service_role` deve ser usada no navegador.

```sh
supabase start
supabase db reset
supabase test db
```

`db reset` recria o banco vazio exclusivamente pelas migrations. Os testes pgTAP verificam a presença das tabelas, políticas e índices; a validação de isolamento com dois usuários ainda exige um projeto/ambiente disponível e deve ser registrada antes de aprovar o Gate 9.1.

Copie `.env.example` para `.env.local` e preencha somente URL e chave publicável do projeto de desenvolvimento. Teste e produção devem usar projetos distintos.
