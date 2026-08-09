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

## 4. Arquitetura atual

### Domínio

`src/domain` contém entidades, tipos, validações, fábricas e serviços temporais puros. As entidades não dependem de React, Zustand ou `localStorage`.

### Aplicação

`src/application/repositories` contém os contratos de persistência. `src/application/services` contém as regras de aplicação para Planejamento e Checklist.

### Infraestrutura

`src/infrastructure/storage` abstrai leitura, escrita, versionamento e validação dos dados. `LocalStorageDriver` é a única implementação autorizada a acessar `window.localStorage`; `MemoryStorageDriver` é usado nos testes.

`src/infrastructure/repositories` implementa os contratos sobre os drivers de storage.

### Composição

`src/services` cria os repositórios e serviços usados pela aplicação com o usuário técnico local, relógio do sistema e geração de UUIDs.

### Estado

- `useTemporalStore` — mês, semana e dia selecionados;
- `usePlanningStore` — metas, datas importantes e tarefas do mês carregado;
- `useChecklistStore` — itens da data carregada.
- `useFocusStore` — sessão de foco global e estado operacional restaurável.
- `useReportStore` — snapshot coerente do relatório para o mês, semana e dia selecionados.
- `usePreferencesStore` — preferências locais e estados de leitura/salvamento.

Cada store mantém apenas o snapshot compatível com seu período. Identificadores de requisição impedem que respostas antigas contaminem o período atual.

### Fluxo de dados

```text
Componentes → stores Zustand → serviços de aplicação → contratos de repositório
                                                        ↓
                                              repositórios locais
                                                        ↓
                                              StorageDriver/localStorage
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

Na conclusão da Etapa 8:

- 84 testes aprovados em 24 arquivos;
- lint aprovado;
- build de produção aprovado;
- `npm audit` com zero vulnerabilidades conhecidas;
- resposta HTTP 200 na nova rota e geração estática das quatro rotas;
- configurações revisadas visualmente em 1440×1100 e 500×1200;
- nenhum acesso direto ao `localStorage` encontrado em componentes ou stores.

Existe um warning não bloqueante no build porque `tailwind.config.ts` não possui tipo de módulo declarado explicitamente no `package.json`.

## 7. Limitações atuais

### Implementação parcial

- Persistência: funcional, mas limitada ao navegador e ao dispositivo atual.
- Usuário e preferências: perfil/preferências locais funcionais; conta real depende da Etapa 9.
- Sessões de foco: funcionais e persistidas localmente; a associação com tarefas/checklist permanece fora do escopo.
- Relatórios: funcionais com sessões persistidas e meta diária configurável.
- Responsividade e acessibilidade: consideradas nas funcionalidades implementadas, mas ainda precisam de uma revisão global.

### Não iniciado

- autenticação, alteração de senha e logout reais;
- backend e banco de dados;
- sincronização entre dispositivos;
- migração dos dados locais para backend;
- persistência do estado temporal.

## 8. Próximas etapas recomendadas

### Etapa 9 — Autenticação e backend (Gate 9.1 bloqueado)

- Migrations iniciais, RLS, índices, configuração local, testes pgTAP e seis ADRs foram preparados.
- Disponibilizar projeto/credenciais Supabase e Supabase CLI/Docker para recriar o banco, executar os testes e comprovar isolamento entre dois usuários.
- Implementar autenticação e sessões seguras.
- Substituir os repositórios locais por implementações remotas, preservando os contratos de aplicação.
- Definir estratégia explícita de migração dos registros locais.
- Adicionar segurança, autorização, tratamento de conflitos e sincronização.

### Etapa 10 — Acabamento e entrega

- Revisão global de responsividade, overflow e acessibilidade.
- Testes integrados e end-to-end.
- Tratamento global de erros e estados offline.
- Observabilidade, deploy e estratégia de backup.
- Revisão de performance e experiência em dispositivos móveis.

## 9. Pendências e inconsistências

- `PROJECT_CONTEXT.md` ainda descreve várias funcionalidades das Etapas 1 a 5 como não implementadas. Ele continua válido para regras de produto, mas sua seção de estado técnico está desatualizada.
- Os contratos atuais devem ser preservados para que a troca de `localStorage` por backend não exija mudanças nos componentes.
- Os dados da chave legada `study-board:tasks` usam a regra semanal antiga e não possuem associação confiável de usuário; qualquer migração deverá ser explícita.
- A associação entre tarefas, checklist e sessões de foco ainda não foi definida. Nenhum vínculo deve ser inventado sem uma decisão de produto.
- Persistir ordem manual de cards ou itens exigiria novos campos e migração de schema; atualmente a ordenação é apenas determinística.
- Perfil, senha e logout dependem da definição de autenticação e não devem ser simulados em `localStorage`.

## 10. Orientação para continuidade

Antes de implementar uma nova etapa:

1. Ler `AGENTS.md`, `PROJECT_CONTEXT.md` e este documento.
2. Inspecionar os componentes, stores, serviços e contratos relacionados.
3. Reutilizar as abstrações existentes e preservar o design atual.
4. Não acessar `localStorage` fora do driver dedicado.
5. Não criar uma segunda fonte de verdade para entidades já existentes.
6. Cobrir regras, concorrência, falhas e isolamento temporal com testes.
7. Executar testes, lint, build, audit e revisão visual antes de concluir.
