# Relatório — Gate 9.1

**Data:** 2026-08-09  
**Resultado:** APROVADO  
**Próxima subetapa:** não iniciada; exige autorização explícita.

## Entregas

- Schema remoto com `profiles`, `user_preferences`, `monthly_goals`, `important_dates`, `tasks`, `daily_checklist_items` e `focus_sessions`.
- UUIDs, FKs para `auth.users`, constraints equivalentes ao domínio, datas civis em `date`, instantes em `timestamptz` e `updated_at` do servidor.
- Índices por usuário e períodos consultados.
- RLS habilitada e forçada nas sete tabelas, com políticas CRUD por proprietário e nenhum acesso funcional de `anon`.
- pgTAP reproduzível local e remoto.
- Revogação de execução pública da função administrativa hospedada `public.rls_auto_enable()`.
- Permissão mínima de `USAGE` no schema `extensions` para o papel interno do runner vinculado, quando existente.

## Migrations aplicadas

1. `20260809090000_initial_schema.sql`
2. `20260809091000_test_support_and_security_hardening.sql`
3. `20260809092000_allow_linked_pgtap_runner.sql`

O dry-run final informou banco remoto atualizado e nenhuma migration pendente. O histórico local e remoto contém as três versões.

## Evidências de segurança e isolamento

A suíte `stage_9_1.test.sql` executa em transação com rollback e simula três identidades. Foram aprovados 24 testes no banco local e 24 no projeto remoto:

- proprietário lê os sete registros próprios;
- segundo usuário lê zero registros do proprietário;
- inserts em nome de outro usuário são rejeitados nas sete tabelas;
- updates cruzados alteram zero registros;
- deletes cruzados removem zero registros;
- RLS está habilitada e forçada nas sete tabelas;
- políticas e índices críticos estão presentes.

O advisor de segurança remoto terminou sem alertas. O lint do schema `public` local e remoto terminou sem erros.

## Qualidade global

- Vitest: 84/84 testes aprovados em 24 arquivos.
- ESLint: aprovado.
- Build Next.js: aprovado, com as cinco rotas estáticas geradas.
- `npm audit`: zero vulnerabilidades.

Warnings não bloqueantes e preexistentes: tipo de módulo do `tailwind.config.ts` e detecção de um `package-lock.json` externo ao repositório pelo Turbopack.

## Problemas encontrados e resoluções

- O remoto não tinha pgTAP: extensão habilitada por migration.
- A função hospedada `rls_auto_enable()` estava executável por papéis públicos: execução revogada por migration condicional.
- O runner remoto não tinha `USAGE` em `extensions`: concedido somente ao papel interno `cli_login_postgres`, quando presente.
- A primeira revogação não era portátil ao stack local: convertida em operação condicional e rebuild completo repetido com sucesso.

## Critérios de aceite

- [x] Banco vazio recriado exclusivamente pelas migrations.
- [x] Constraints, relacionamentos e índices verificados.
- [x] Isolamento CRUD entre usuários comprovado local e remotamente.
- [x] Nenhuma tabela funcional acessível anonimamente.
- [x] Nenhuma credencial administrativa adicionada ao código ou bundle.
- [x] Lint, advisor de segurança, testes, build e audit aprovados.

## Recomendação

**SIM**, o Gate 9.1 está apto a liberar a Etapa 9.2. A Etapa 9.2 não foi iniciada e deve aguardar aprovação explícita.
