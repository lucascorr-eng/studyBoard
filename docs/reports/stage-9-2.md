# Relatório — Gate 9.2: Autenticação

**Data:** 2026-08-09  
**Resultado:** APROVADO  
**Etapa 9.3:** não iniciada.

## Entregas implementadas

- Supabase Auth com SSR, cookies por requisição, PKCE e clientes separados por ambiente.
- Cadastro por email/senha, confirmação obrigatória, login, Google OAuth, recuperação, redefinição, logout e renovação segura de sessão.
- Rotas protegidas validadas no servidor com `auth.getUser()`; o Proxy somente renova cookies e faz proteção preliminar.
- Redirects internos sanitizados e mensagens públicas sem enumeração de contas.
- Limpeza dos stores Zustand em logout e mudança de identidade, sem gravar, apagar, copiar ou importar dados locais.
- Workspace local preservado e oculto até as Etapas 9.3–9.4.
- Ajuste visual do estado temporário: `max-w-xl` conflitou com o token de espaçamento `xl` do Tailwind e foi substituído por largura explícita de `36rem`.
- SMTP Gmail configurado somente para validação do gate; templates remotos de confirmação e recovery usam `token_hash` com `/auth/confirm` para completar a sessão SSR.

## Validações aprovadas

- Configuração local e remota: email e Google habilitados; callbacks OAuth locais/remotos levam a `accounts.google.com` com os callbacks Supabase corretos.
- Google OAuth real aprovado no Supabase local e no projeto remoto.
- Cadastro email/senha, entrega de email, confirmação SSR real, login após confirmação, recuperação e redefinição de senha aprovados localmente e no remoto.
- Logout, rotas protegidas, cookie inválido (`307`) e refresh token inválido remoto (`400`) aprovados.
- Renovação real de sessão, invalidação no logout, confirmação via Mailpit e recuperação local aprovadas contra o Supabase local.
- Troca real entre conta email e conta Google no mesmo navegador aprovada, sem reaproveitamento de identidade; a limpeza dos snapshots em memória é coberta por teste unitário.
- Dados locais preservados e não carregados pelas páginas protegidas durante a 9.2; o teste de reset confirma que `localStorage` não é alterado.
- 101 testes Vitest em 28 arquivos aprovados; lint, build e `npm audit` aprovados, sem vulnerabilidades.
- RLS pgTAP: 24/24 local e 24/24 remoto; lint do schema público sem erros em ambos.
- Busca final: nenhum segredo Google, `sb_secret_`, service role ou variável administrativa no código versionável ou no bundle do navegador.

## Security Advisor e risco conhecido

O Security Advisor remoto terminou com **0 erros** e uma advertência: `Leaked Password Protection Disabled`. A proteção contra senhas vazadas usa HaveIBeenPwned e está indisponível no plano Supabase Free; o Dashboard recusou sua ativação sem plano Pro.

Exceção aprovada para este gate: a advertência é não acionável dentro dos recursos contratados e não reduz os demais critérios de segurança. Mitigações ativas:

- mínimo remoto de oito caracteres comprovado por tentativa de cadastro com sete caracteres rejeitada (`400`);
- validação de senha no cliente e no serviço;
- confirmação de email, PKCE, cookies HttpOnly, redirects internos, RLS e bloqueio de credenciais administrativas;
- mensagens neutras para cadastro e recuperação.

Antes de produção, reavaliar a contratação do plano Pro e ativar Leaked Password Protection; isso permanece um risco/limitação conhecido do plano Free.

## Critérios do gate

- [x] Cadastro, confirmação, login, recovery, refresh e logout locais.
- [x] Google OAuth real local e remoto.
- [x] Cadastro, confirmação, login, recovery e logout reais no remoto.
- [x] Proteção de rotas, sessão inválida e redirects seguros.
- [x] Troca entre duas contas sem vazamento de identidade ou snapshot em memória.
- [x] Dados locais preservados, ocultos e sem montagem funcional.
- [x] Regressão RLS e verificações globais aprovadas.
- [x] Advisor sem erros e sem alertas acionáveis no plano Free; limitação HIBP documentada.

## Pendências e riscos

- Leaked Password Protection exige plano Supabase Pro ou superior e está desativada no plano Free atual.
- Os avisos preexistentes do build sobre `package-lock.json` externo ao repositório e tipo de módulo do Tailwind permanecem não bloqueantes.
- A Etapa 9.3 não foi iniciada; não há repositórios remotos, migração ou sincronização implementados.

## Recomendação

**SIM** para iniciar a Etapa 9.3, mediante autorização separada. A autenticação, a proteção de rotas e o isolamento de sessão necessários como pré-requisito estão aprovados. A limitação do plano Free está documentada e não há alerta acionável pendente neste gate.
