# Relatório — Gate 9.3: Repositórios remotos

**Data:** 2026-08-09  
**Resultado:** APROVADO  
**Etapa 9.4:** não iniciada; depende de autorização e plano separados.

## Entregas implementadas

- Implementações Supabase dos contratos de usuário atual, preferências, metas mensais, datas importantes, tarefas, checklist diário e sessões de foco.
- Mapeamento validado entre colunas `snake_case` do Postgres e entidades `camelCase` do domínio.
- Composição autenticada por `AuthIdentity.id`; `LOCAL_USER_ID` e os repositórios locais deixaram de participar dos fluxos funcionais.
- Cliente Supabase de navegador restrito à infraestrutura; componentes e stores permanecem independentes do SDK.
- Dashboard, Planejamento, Checklist, Foco, Preferências e Relatórios restaurados sobre os repositórios remotos.
- Timestamps confirmados pelo servidor após mutações; consultas mensais, semanais, diárias e de foco por interseção preservam as regras existentes.
- Respostas iniciadas por uma identidade são invalidadas quando a conta muda, antes que stores, rollback ou snapshots possam expor estado anterior.
- Snapshot operacional de foco isolado por usuário autenticado e descartado na troca de conta/logout.
- Coleções funcionais locais, chave legada e snapshot local anterior preservados e não montados. Nenhuma importação, fila offline, cache remoto ou sincronização foi criada.

## Validações aprovadas

- Vitest: **105/105 testes** aprovados em 29 arquivos.
- Testes novos cobrem mapeadores remotos, respostas inválidas e isolamento da chave de snapshot autenticada sem alterar a chave local anterior.
- CRUD real no Supabase local e remoto para preferências, metas, datas, tarefas, checklist e foco.
- Consultas reais por mês, semana, dia e interseção temporal de foco aprovadas.
- Duas contas temporárias locais e duas remotas: segunda conta leu zero registros; inserção cruzada foi rejeitada; update e delete cruzados afetaram zero registros. As contas temporárias foram removidas ao final.
- Regressão pgTAP RLS: **24/24 local** e **24/24 remoto**.
- Lint do schema `public`: sem erros local ou remotamente; migrations local/remoto alinhadas e nenhuma migration nova necessária.
- ESLint e build Next.js aprovados; `npm audit` com zero vulnerabilidades.
- Busca estática: zero imports diretos do SDK em componentes/stores, zero referências das coleções funcionais locais nos fluxos autenticados e zero padrões de credenciais administrativas no código.
- Rotas sem sessão e com cookie inválido continuam redirecionando para `/entrar`.
- Revisão funcional e visual no projeto remoto aprovada pelo usuário em Dashboard, Planejamento, Checklist, Foco, Preferências e Relatórios.

## Segurança e riscos conhecidos

- RLS permanece a barreira final de isolamento e foi revalidada local e remotamente.
- Nenhuma service role, chave secreta ou token foi persistido no repositório ou enviado ao bundle do navegador.
- O schema não mudou na 9.3; permanece o resultado do Security Advisor aprovado no Gate 9.2: zero erros e apenas `Leaked Password Protection Disabled`, limitação aceita do plano Free com as mitigações já documentadas.
- O modo é exclusivamente online. Indisponibilidade de rede apresenta erro e retry manual; não existe fila, cache funcional ou mutação offline.
- A primeira tentativa automatizada de criar usuários remotos com o novo formato de chave secreta foi recusada antes de criar registros. O teste foi repetido com a credencial administrativa legada apropriada, mantida somente no processo, e passou; nenhuma credencial foi exibida ou gravada.
- Permanecem os avisos não bloqueantes do build sobre `package-lock.json` externo ao repositório e tipo de módulo do Tailwind.

## Critérios do gate

- [x] Todos os fluxos funcionais operam online por repositórios Supabase.
- [x] Identidade autenticada substitui o usuário técnico.
- [x] Componentes e stores não selecionam infraestrutura nem importam o SDK.
- [x] CRUD e consultas temporais aprovados local e remotamente.
- [x] RLS e troca de contas impedem exposição cruzada de dados e snapshots.
- [x] Respostas obsoletas são ignoradas após troca de identidade.
- [x] Dados locais permanecem intactos, ocultos e não montados.
- [x] Nenhum trabalho da importação 9.4 ou sincronização 9.5 foi antecipado.
- [x] Testes, lint, build, audit e validação visual aprovados.

## Recomendação

**SIM** para preparar o plano da Etapa 9.4. A implementação da 9.4 não deve começar sem aprovação separada, pois envolve inventário, consentimento e importação idempotente dos dados locais preservados.
