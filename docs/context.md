# Study Board — Estado atual do projeto

Este documento resume o estado técnico atual do Study Board após as Etapas 1 a 8. O arquivo [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md) continua sendo a fonte de verdade para as regras e objetivos do produto. Este resumo deve ser usado como referência de continuidade para as próximas implementações.

## 1. Visão geral

O Study Board é uma aplicação de organização pessoal de estudos e tarefas baseada no fluxo:

> Planejamento mensal → organização semanal → execução diária → registro de foco → relatórios

O planejamento mensal cria metas, datas importantes e tarefas. As tarefas são distribuídas entre semanas reais e alimentam o Kanban semanal. O checklist representa pequenas atividades independentes associadas a uma data civil específica.

## 2. Tecnologias e rotas

Tecnologias principais:

- Next.js 16 com App Router;
- React 19;
- TypeScript;
- Zustand para estado client-side;
- Tailwind CSS;
- dnd-kit para drag-and-drop;
- Vitest e Testing Library;
- `localStorage` como persistência temporária.

Rotas existentes:

- `/` — Dashboard semanal, Kanban, checklist e resumos;
- `/planejamento` — planejamento mensal;
- `/relatorio` — relatórios funcionais derivados das sessões de foco persistidas.
- `/configuracoes` — perfil local, aparência, meta diária e preferências do Pomodoro.

O layout raiz permanece como Server Component. O shell compartilhado client-side concentra Header, Sidebar, pathname e inicialização do estado temporal.

## 3. Etapas concluídas

### Etapa 1 — Fundação de domínio e persistência

Status: **implementada**.

- Tipos comuns e validações de `EntityId`, `ISODate`, `ISODateTime` e `YearMonth`.
- Entidades `User`, `UserPreferences`, `MonthlyGoal`, `ImportantDate`, `Task`, `DailyChecklistItem` e `FocusSession`.
- Contratos assíncronos de repositório independentes da tecnologia de armazenamento.
- Drivers de storage local e em memória.
- Repositórios locais com validação dos registros, isolamento por usuário e consultas temporais.
- Namespace versionado `study-board:v1:*`.
- Fábrica de entidades com gerador de IDs e relógio injetáveis.
- Usuário técnico local constante enquanto não existe autenticação.
- Regra temporal e semanal implementada com aritmética de datas civis em UTC.

### Etapa 2 — Estado temporal e shell compartilhado

Status: **implementada**.

- Store Zustand com `selectedMonth`, `selectedWeekStart`, `selectedDate` e data local atual.
- Sincronização obrigatória entre mês, semana e dia.
- Inicialização no navegador sem leitura do relógio durante SSR.
- Navegação entre meses e semanas.
- Calendários dinâmicos com grades de 4, 5 ou 6 semanas.
- Shell compartilhado com Header e Sidebar.
- Estado temporal compartilhado entre as rotas durante a navegação client-side.

### Etapa 3 — Planejamento mensal

Status: **implementada**.

- CRUD persistente de metas mensais.
- CRUD persistente de datas importantes.
- CRUD persistente de tarefas.
- Formulários controlados, validação, estados de carregamento e prevenção de submissões duplicadas.
- Seleção das semanas oficiais do planejamento.
- Indicadores do calendário derivados das datas importantes persistidas.
- Dados atualizados quando o mês selecionado muda.
- Mocks das funcionalidades integradas removidos da página de Planejamento.

### Etapa 4 — Dashboard semanal e Kanban

Status: **implementada**.

- O Dashboard utiliza a mesma coleção de `Task` criada no Planejamento.
- Filtro semanal por igualdade exata de `weekStartDate`.
- Colunas `PENDING`, `DOING` e `DONE`.
- Drag-and-drop entre colunas com persistência do status.
- Atualização otimista, rollback e bloqueio de operações concorrentes na mesma tarefa.
- Alternativa acessível para alteração de status.
- Criação, edição e exclusão de tarefas também disponíveis pelo Dashboard.
- Resumos e listas mensais derivados das coleções reais.
- Stores, tipos e componentes experimentais duplicados de tarefas foram removidos.
- A ordem dos cards é determinística; não existe ordenação manual persistida.

### Etapa 5 — Checklist diário

Status: **implementada**.

- Checklist sincronizado exclusivamente com `selectedDate`.
- Store e serviço próprios, independentes do planejamento mensal.
- Criação, conclusão, reabertura, edição inline e exclusão com confirmação.
- Histórico preservado por data.
- Itens concluídos aparecem primeiro; cada grupo é ordenado por criação e ID.
- Carregamento, estado vazio, mensagens de erro e retry.
- Atualização otimista com rollback para toggle, edição e exclusão.
- Proteção contra respostas atrasadas, mudança rápida de data e ações duplicadas.
- Mock diário e data fixa de junho removidos.

### Etapa 6 — Foco, Pomodoro e cronômetro

Status: **implementada**.

- Modal global aberto pelo relógio do Header e preservado entre navegações.
- Pomodoro regressivo com foco, pausa curta e pausa longa após quatro ciclos.
- Cronômetro crescente com início, pausa, retomada, conclusão e cancelamento.
- Tempo efetivo derivado de timestamps; pausas não entram em `durationSeconds`.
- Snapshot operacional versionado e separado das sessões concluídas.
- Restauração após reload mantendo o timezone IANA capturado no início.
- Conclusão idempotente, retry após falha e persistência automática de blocos Pomodoro.
- Indicador de sessão ativa no Header e modal com contenção e restauração de foco.

### Etapa 7 — Relatórios funcionais

Status: **implementada**.

- Snapshot único com foco mensal, semanal e diário e comparações com períodos anteriores.
- Divisão de sessões entre dias civis usando o timezone IANA capturado em cada sessão.
- Meta diária padrão de 120 minutos, dias atingidos, maior streak, melhor dia e média por dia estudado.
- Gráfico mensal com todos os dias, inclusive zeros, linha de meta e tabela textual equivalente.
- Estados de carregamento, vazio, erro e retry.
- Store protegida contra respostas atrasadas ao trocar mês, semana ou dia.
- Consulta de sessões por interseção temporal estrita e isolamento por usuário.

### Etapa 8 — Preferências e perfil local

Status: **implementada**.

- Nome de exibição local sem simulação de conta.
- Tema claro, escuro ou do sistema aplicado ao shell.
- Meta diária, durações e tamanho do ciclo do Pomodoro configuráveis.
- Timezone IANA padrão capturado somente por novas sessões.
- Migração explícita da coleção de preferências do schema v1 para v2.
- Serviço e store com defaults, validação, salvamento, erro e retry.
- Relatórios usam a meta atual e ciclos ativos preservam a configuração inicial.

### Etapa 9 — Autenticação, backend, importação e offline

Status: **implementada e aprovada**.

- Supabase Auth com email/senha, Google OAuth, confirmação, recuperação, renovação, logout e rotas protegidas.
- Schema remoto reproduzível por migrations, RLS forçada e isolamento comprovado entre identidades.
- Repositórios Supabase preservam os contratos de domínio; componentes e stores não acessam o SDK.
- Importação local exclusivamente consentida, idempotente, retomável e vinculada a inventário imutável por hash.
- Cache e fila persistentes por `AuthIdentity.id`, replay FIFO e retry exponencial.
- RPC transacional `apply_sync_operation` aplica as seis coleções funcionais com ledger idempotente.
- Conflitos preservam versões base, local e remota até decisão explícita; nenhuma sobrescrita ou restauração ocorre silenciosamente.
- Logout com fila permite sincronizar, manter privadamente para a mesma conta ou descartar mediante confirmação.

## 4. Arquitetura atual

### Domínio

`src/domain` contém entidades, tipos, validações, fábricas e serviços temporais puros. As entidades não dependem de React, Zustand ou `localStorage`.

### Aplicação

`src/application/repositories` contém os contratos de persistência. `src/application/services` contém as regras de aplicação para Planejamento e Checklist.

### Infraestrutura

`src/infrastructure/storage` abstrai leitura, escrita, versionamento e validação dos dados. `LocalStorageDriver` é a única implementação autorizada a acessar `window.localStorage`; `MemoryStorageDriver` é usado nos testes.

`src/infrastructure/repositories` implementa os contratos locais, remotos e a composição sincronizada. `src/infrastructure/sync` mantém cache, fila, conflitos e o gateway da RPC transacional.

### Composição

`src/services` compõe os serviços para a identidade autenticada, os repositórios Supabase sincronizados, o coordenador offline, relógio do sistema e geração de UUIDs. Trocas de identidade invalidam respostas antigas e desmontam o estado anterior.

### Estado

- `useTemporalStore` — mês, semana e dia selecionados;
- `usePlanningStore` — metas, datas importantes e tarefas do mês carregado;
- `useChecklistStore` — itens da data carregada.
- `useFocusStore` — sessão de foco global e estado operacional restaurável.
- `useReportStore` — snapshot coerente do relatório para o mês, semana e dia selecionados.
- `usePreferencesStore` — preferências autenticadas e estados de leitura/salvamento.
- `useSyncStore` — estados globais `ONLINE`, `SYNCING`, `OFFLINE` e `ERROR`.

Cada store mantém apenas o snapshot compatível com seu período. Identificadores de requisição impedem que respostas antigas contaminem o período atual.

### Fluxo de dados

```text
Componentes → stores Zustand → serviços de aplicação → contratos de repositório
                                                        ↓
                                        repositórios sincronizados
                                                        ↓
                              Supabase/RLS + cache e fila por identidade
```

Os componentes não acessam diretamente `localStorage` e não criam coleções paralelas para as mesmas entidades.

## 5. Regras importantes

### Semanas oficiais

- Toda semana começa no domingo e termina no sábado.
- Toda semana possui exatamente sete dias.
- Uma semana pertence ao mês que contém pelo menos quatro de seus dias.
- O mês proprietário pode ser obtido pela quarta-feira da semana.
- `Task` persiste apenas `weekStartDate`, sempre normalizado para domingo.
- Número da semana e mês do planejamento são sempre derivados.

Exemplo oficial:

- `26/07–01/08/2026` pertence a julho;
- `02/08–08/08/2026` é a Semana 1 de agosto;
- `30/08–05/09/2026` é a Semana 1 de setembro.

### Estado temporal

Após a inicialização:

- `selectedWeekStart` é sempre domingo;
- `selectedMonth` é o mês proprietário de `selectedWeekStart`;
- `selectedDate` está dentro da semana selecionada.

O dia civil local do navegador é construído com `getFullYear`, `getMonth` e `getDate`, sem `toISOString`.

### Persistência

- Todos os registros são isolados pelo `userId`.
- Componentes e stores não acessam `localStorage` diretamente.
- Senhas nunca são armazenadas localmente.
- A seleção temporal não é persistida.
- A chave legada `study-board:tasks` não é migrada ou apagada automaticamente.

## 6. Estado de qualidade

Na conclusão da Etapa 9:

- 137 testes aprovados em 36 arquivos;
- pgTAP completo com 63/63 testes localmente e 63/63 remotamente;
- RLS cruzada e schema lint aprovados nos dois ambientes;
- lint aprovado;
- build de produção aprovado;
- `npm audit` com zero vulnerabilidades conhecidas;
- conflitos revisados visualmente em 1440×1100 e 500×1200, inclusive tema escuro e overflow;
- navegação por teclado, foco, diálogos, loading e erros revisados;
- Security Advisor remoto sem novos alertas acionáveis.

Existe um warning não bloqueante no build porque `tailwind.config.ts` não possui tipo de módulo declarado explicitamente no `package.json`.

## 7. Limitações atuais

### Limitações deliberadas

- Persistência autenticada: funcional, remota e com comportamento offline para os snapshots e mutações definidos na Etapa 9.5.
- Dados locais históricos permanecem intactos após importação e só podem ser removidos por ação posterior explicitamente solicitada.
- Sessões de foco: conclusões persistidas remotamente; o snapshot operacional ativo permanece local, isolado por identidade. A associação com tarefas/checklist permanece fora do escopo.
- Relatórios: funcionais com sessões remotas e meta diária configurável.
- Responsividade e acessibilidade: consideradas nas funcionalidades implementadas, mas ainda precisam de uma revisão global.
- `Leaked Password Protection Disabled` permanece como limitação aceita do plano Supabase Free e deve ser reavaliada antes da produção.

### Não iniciado

- persistência remota do estado temporal, que não integra os contratos funcionais atuais.

## 8. Próximas etapas recomendadas

### Etapa 9 — concluída (Gates 9.1–9.5 aprovados)

- Três migrations versionadas criam o schema remoto, habilitam testes pgTAP e protegem a função administrativa criada pelo ambiente hospedado.
- Rebuild local e testes pgTAP locais/remotos aprovados; isolamento de leitura, criação, atualização e exclusão entre usuários comprovado nas sete tabelas.
- Lint do schema público sem erros e histórico local/remoto sincronizado. O Advisor permanece sem erros e com a limitação do plano Free descrita abaixo.
- Gates 9.1 a 9.5 concluídos. A autenticação SSR e os fluxos email/Google permanecem aprovados; os contratos funcionais usam implementações Supabase sincronizadas e compostas pela identidade autenticada.
- Dashboard, Planejamento, Checklist, Foco, Preferências e Relatórios operam online sobre dados remotos. CRUD e consultas temporais foram aprovados local e remotamente, com isolamento entre duas contas e regressão RLS 24/24 em ambos os ambientes.
- Respostas remotas antigas são invalidadas na troca de identidade; snapshots operacionais de foco são isolados por conta. Componentes e stores não importam o SDK nem selecionam infraestrutura.
- Dados funcionais locais permanecem intactos após importação consentida. Inventário, hash, consentimento, retomada e proveniência impedem importação automática ou silenciosa.
- Security Advisor remoto: 0 erros. A advertência `Leaked Password Protection Disabled` é uma limitação não acionável do plano Supabase Free, pois a integração HaveIBeenPwned exige plano Pro; foi aceita para o Gate 9.2 com mínimo remoto de oito caracteres comprovado, validações de senha, confirmação de email, cookies HttpOnly, PKCE, RLS e redirects seguros como mitigações. Reavaliar/ativar antes de produção.
- Cache, fila, replay idempotente, conflitos explícitos e logout com operações pendentes estão aprovados e isolados por identidade.

### Etapa 10 — Acabamento e entrega

- Revisão global de responsividade, overflow e acessibilidade.
- Testes integrados e end-to-end.
- Tratamento global de erros e estados offline.
- Observabilidade, deploy e estratégia de backup.
- Revisão de performance e experiência em dispositivos móveis.

## 9. Pendências e inconsistências

- `PROJECT_CONTEXT.md` ainda descreve várias funcionalidades das Etapas 1 a 5 como não implementadas. Ele continua válido para regras de produto, mas sua seção de estado técnico está desatualizada.
- Os contratos atuais foram preservados na migração para Supabase e continuam sendo a fronteira obrigatória para futuras mudanças de infraestrutura.
- Os dados da chave legada `study-board:tasks` usam a regra semanal antiga e não possuem associação confiável de usuário; qualquer migração deverá ser explícita.
- A associação entre tarefas, checklist e sessões de foco ainda não foi definida. Nenhum vínculo deve ser inventado sem uma decisão de produto.
- Persistir ordem manual de cards ou itens exigiria novos campos e migração de schema; atualmente a ordenação é apenas determinística.
- Perfil, recuperação de senha e logout usam Supabase Auth; senhas e sessões nunca devem ser simuladas ou persistidas em `localStorage`.

## 10. Orientação para continuidade

Antes de implementar uma nova etapa:

1. Ler `AGENTS.md`, `PROJECT_CONTEXT.md` e este documento.
2. Inspecionar os componentes, stores, serviços e contratos relacionados.
3. Reutilizar as abstrações existentes e preservar o design atual.
4. Não acessar `localStorage` fora do driver dedicado.
5. Não criar uma segunda fonte de verdade para entidades já existentes.
6. Cobrir regras, concorrência, falhas e isolamento temporal com testes.
7. Executar testes, lint, build, audit e revisão visual antes de concluir.
