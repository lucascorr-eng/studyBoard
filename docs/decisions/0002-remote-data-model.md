# ADR 0002 — Modelo de dados remoto

**Status:** aceito em 2026-08-09.

Postgres/Supabase será a fonte remota. Entidades do usuário usam UUID, `user_id` ligado a `auth.users`, datas civis em `date`, instantes em `timestamptz` e `updated_at` gerado pelo servidor. `month` é o primeiro dia do mês. Todas as tabelas funcionais têm RLS forçada e políticas por proprietário. Índices refletem consultas atuais de mês, semana, dia e interseção de foco.
