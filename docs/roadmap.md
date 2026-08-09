# Study Board — Roadmap de execução

Este documento é a fonte de execução das Etapas 1 a 10 do Study Board. [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md) permanece como fonte das regras e objetivos do produto, enquanto [`context.md`](context.md) registra o estado técnico atual. Em caso de conflito, as regras de produto vêm de `PROJECT_CONTEXT.md`; o estado da implementação vem de `context.md`.

As Etapas 1 a 5 estão concluídas e serão auditadas, sem reimplementação preventiva. As Etapas 6 a 10 são trabalho futuro. Somente uma etapa pode permanecer em execução por vez, e a seguinte só começa após o atendimento dos critérios de aceite da anterior.

Não há estimativas de prazo neste roadmap porque o projeto ainda não dispõe de dados históricos suficientes para estimativas responsáveis.

## 1. Como executar este roadmap

### Status permitidos

- `não iniciada` — nenhuma implementação da etapa foi iniciada;
- `em execução` — etapa ativa no momento;
- `bloqueada` — existe impedimento concreto documentado;
- `concluída` — todos os critérios de aceite e o checklist de conclusão foram atendidos.

### Regras gerais

Antes de cada etapa:

1. Ler `AGENTS.md`, `docs/PROJECT_CONTEXT.md`, `docs/context.md` e este roadmap.
2. Ler em `node_modules/next/dist/docs/` os guias relevantes do Next.js 16 antes de alterar código Next.js.
3. Inspecionar componentes, stores, serviços, contratos, repositórios e testes relacionados.
4. Confirmar o status do worktree e preservar alterações não relacionadas.
5. Marcar somente a etapa atual como `em execução`.

Durante a implementação:

- preservar o fluxo `componentes → stores → serviços → contratos → repositórios`;
- impedir acesso direto ao armazenamento em componentes e stores;
- não criar coleções paralelas para entidades existentes;
- usar datas civis sem conversões UTC acidentais;
- manter isolamento por usuário em consultas e mutações;
- tratar carregamento, estado vazio, erro, retry, concorrência e respostas atrasadas;
- preservar o design e reutilizar componentes existentes sempre que possível;
- considerar teclado, leitor de tela, responsividade e overflow desde a implementação;
- registrar decisões arquiteturais relevantes em `docs/decisions/`.

### Semântica temporal

- Datas civis, como `selectedDate`, início de semana, mês e datas importantes, permanecem representadas como `YYYY-MM-DD` e nunca sofrem conversão implícita para UTC.
- Instantes reais, como `startedAt`, `endedAt`, `createdAt` e `updatedAt`, representam momentos absolutos e são persistidos em UTC.
- Toda conversão entre instante e data, semana ou mês civil exige um timezone IANA explícito.
- Regras de negócio nunca podem depender do timezone do servidor nem de offset fixo.
- Mudanças de horário de verão são resolvidas pelas regras da base IANA.
- Cada `FocusSession` captura o timezone IANA vigente no início; pausar, retomar, navegar, recarregar ou mudar o timezone do dispositivo não altera o timezone da sessão.
- Uma preferência futura de timezone altera somente novas sessões e não exige mudança no formato UTC dos instantes persistidos.

### Princípio de implementação mínima

- Implementar somente abstrações necessárias aos requisitos da etapa atual ou a contratos explicitamente previstos pelas etapas seguintes.
- Não criar infraestrutura genérica para requisitos hipotéticos.
- Não introduzir bibliotecas, padrões, serviços ou camadas sem necessidade concreta.
- Não antecipar implementação de uma etapa futura, salvo a menor alteração necessária para preservar um contrato explícito.
- Não refatorar código estável fora do escopo sem defeito demonstrável.
- Preferir a menor mudança que satisfaça integralmente os critérios de aceite.

Ao concluir cada etapa:

1. Executar testes unitários e de integração aplicáveis.
2. Executar `npm run test:run`, `npm run lint` e `npm run build`.
3. Revisar `npm audit`.
4. Fazer revisão visual em desktop e viewport móvel.
5. Remover mocks substituídos pela etapa.
6. Atualizar `docs/context.md` e este roadmap.
7. Registrar arquivos alterados, entregas, decisões, testes e verificações de qualidade.
8. Verificar e registrar cada critério de aceite individualmente.
9. Registrar desvios do roadmap, suas justificativas e riscos introduzidos ou ainda existentes.
10. Registrar pendências e recomendar `SIM` ou `NÃO` para iniciar a próxima etapa, sempre com justificativa.

Uma recomendação `NÃO` encerra a execução da etapa e impede o início da seguinte até nova instrução e resolução explícita do gate.

### Definition of Done comum

Uma etapa somente pode ser marcada como concluída quando:

- as regras de negócio estiverem cobertas por testes;
- os fluxos principais puderem ser operados por teclado;
- erros não causarem perda silenciosa de dados;
- os layouts tiverem sido verificados em desktop e viewport móvel;
- não houver violação conhecida de isolamento temporal ou por usuário;
- testes, lint e build estiverem aprovados;
- o audit tiver sido revisado;
- os mocks substituídos tiverem sido removidos;
- a documentação e as pendências tiverem sido atualizadas.

## 2. Visão geral das etapas

| Etapa | Nome | Status | Dependência principal |
| --- | --- | --- | --- |
| 1 | Fundação de domínio e persistência | concluída — auditoria pendente | nenhuma |
| 2 | Estado temporal e shell compartilhado | concluída — auditoria pendente | Etapa 1 |
| 3 | Planejamento mensal | concluída — auditoria pendente | Etapas 1 e 2 |
| 4 | Dashboard semanal e Kanban | concluída — auditoria pendente | Etapas 1 a 3 |
| 5 | Checklist diário | concluída — auditoria pendente | Etapas 1 e 2 |
| 6 | Foco, Pomodoro e cronômetro | concluída | auditoria das Etapas 1 a 5 |
| 7 | Relatórios funcionais | concluída | Etapa 6 |
| 8 | Preferências e perfil local | concluída | Etapas 6 e 7 |
| 9.1 | Supabase, schema remoto e segurança | concluída | Etapas 6 a 8 estabilizadas |
| 9.2 | Autenticação | concluída | Etapa 9.1 |
| 9.3 | Repositórios remotos | concluída | Etapa 9.2 |
| 9.4 | Importação dos dados locais | não iniciada | Etapa 9.3 |
| 9.5 | Offline e sincronização | não iniciada | Etapa 9.4 |
| 10 | Acabamento e entrega | não iniciada | Etapa 9.5 |

## 3. Etapa 1 — Fundação de domínio e persistência

**Status:** concluída — auditoria pendente.

### Objetivo

Confirmar que a base de domínio e persistência já implementada permanece coerente, segura e preparada para a substituição futura do armazenamento local por backend.

### Dependências

- Nenhuma etapa anterior.
- Regras de produto e semanas oficiais em `PROJECT_CONTEXT.md`.

### Entregas existentes a auditar

- tipos temporais e identificadores;
- entidades e validadores;
- fábricas com ID e relógio injetáveis;
- contratos assíncronos de repositório;
- drivers local e em memória;
- coleções versionadas;
- isolamento por usuário;
- normalização das semanas oficiais.

### Auditoria por camada

**Domínio**

- Confirmar que entidades não dependem de React, Zustand ou storage.
- Confirmar validações de `EntityId`, `ISODate`, `ISODateTime` e `YearMonth`.
- Confirmar invariantes de tarefas, checklist, preferências e sessões de foco.
- Confirmar que `Task.weekStartDate` sempre é normalizado para domingo.

**Aplicação**

- Confirmar que contratos não expõem detalhes de `localStorage`.
- Confirmar operações assíncronas e tipos de retorno consistentes.
- Confirmar que consultas temporais recebem períodos explícitos.

**Infraestrutura**

- Confirmar validação de registros lidos.
- Confirmar namespace `study-board:v1:*`.
- Confirmar isolamento por `userId` em todas as consultas aplicáveis.
- Confirmar que somente `LocalStorageDriver` acessa `window.localStorage`.
- Confirmar comportamento seguro diante de JSON inválido, versão desconhecida e falha de escrita.

### Regras e erros

- Registros inválidos devem ser ignorados ou rejeitados com segurança.
- Senhas nunca devem ser armazenadas localmente.
- A chave legada `study-board:tasks` não deve ser migrada ou apagada implicitamente.
- Nenhuma refatoração será feita se a auditoria não encontrar defeito real.

### Testes

- Validadores aceitam registros válidos e rejeitam campos inválidos.
- Fábricas usam relógio e gerador de ID injetados.
- Repositórios isolam dois usuários com registros semelhantes.
- Consultas de semana e mês respeitam a regra oficial.
- Coleções lidam com dados corrompidos sem contaminar o estado válido.

### Revisão visual e acessibilidade

Não há entrega visual própria. Confirmar apenas que correções eventualmente necessárias não alteram a interface.

### Critérios de aceite

- Todos os pontos da auditoria possuem evidência em código ou teste.
- Nenhum acesso indevido ao armazenamento é encontrado.
- Não há persistência de senha.
- Contratos continuam independentes da tecnologia de armazenamento.

### Fora do escopo

- backend;
- migração da chave legada;
- autenticação;
- mudança de schema sem defeito comprovado.

### Checklist de conclusão

- [ ] Auditoria documentada.
- [ ] Testes relevantes executados.
- [ ] Defeitos encontrados corrigidos e testados.
- [ ] `context.md` atualizado.

## 4. Etapa 2 — Estado temporal e shell compartilhado

**Status:** concluída — auditoria pendente.

### Objetivo

Confirmar que mês, semana e dia permanecem sincronizados e que o shell compartilhado preserva o estado durante navegação client-side sem erros de hidratação.

### Dependências

- Fundação temporal e regra semanal da Etapa 1.

### Entregas existentes a auditar

- inicialização somente no cliente;
- sincronização entre mês, semana e dia;
- domingo como início da semana;
- mês proprietário derivado da quarta-feira;
- navegação entre períodos;
- preservação do estado entre rotas;
- calendários de quatro, cinco ou seis semanas.

### Auditoria por camada

- Validar invariantes do store temporal após cada ação pública.
- Confirmar que SSR não lê o relógio do navegador.
- Confirmar que a data civil local usa `getFullYear`, `getMonth` e `getDate`.
- Confirmar que troca de mês seleciona uma semana pertencente ao novo planejamento.
- Confirmar que troca de semana mantém `selectedDate` dentro da semana.
- Confirmar que Header, Sidebar e conteúdo compartilham um único shell.

### Estados e erros

- A aplicação deve possuir estado inicial explícito antes da inicialização no navegador.
- Ações anteriores à inicialização não podem gerar datas inválidas.
- Navegação rápida não pode produzir combinações inconsistentes de período.

### Testes

- Virada de mês e ano.
- Semanas que atravessam meses.
- Meses com quatro, cinco e seis linhas.
- Dia atual em horário de verão.
- Inicialização e reidratação.
- Navegação entre todas as rotas existentes.

### Revisão visual e acessibilidade

- Calendários não devem possuir scroll interno.
- Dias adjacentes devem permanecer legíveis.
- Navegação temporal deve funcionar por teclado.
- Shell não deve gerar overflow horizontal em viewport móvel.

### Critérios de aceite

- Invariantes temporais permanecem verdadeiras após todas as ações.
- Não existem warnings de hidratação ligados ao relógio ou período.
- Estado permanece compartilhado entre rotas.

### Fora do escopo

- persistência da seleção temporal;
- alteração da regra oficial de semanas.

### Checklist de conclusão

- [ ] Auditoria temporal documentada.
- [ ] Casos de fronteira testados.
- [ ] Revisão do shell concluída.
- [ ] `context.md` atualizado.

## 5. Etapa 3 — Planejamento mensal

**Status:** concluída — auditoria pendente.

### Objetivo

Confirmar que metas, datas importantes e tarefas representam exclusivamente o planejamento mensal selecionado e compartilham a mesma fonte persistida usada pelo restante da aplicação.

### Dependências

- Etapas 1 e 2.

### Entregas existentes a auditar

- CRUD de metas, datas importantes e tarefas;
- filtros pelo mês proprietário;
- formulários e validações;
- prevenção de submissão duplicada;
- calendários e indicadores persistidos;
- scroll interno dos boxes;
- ausência de dados demonstrativos concorrentes.

### Auditoria por camada

- Confirmar que serviços normalizam e validam entradas.
- Confirmar que store mantém somente o snapshot do mês carregado.
- Confirmar proteção contra respostas atrasadas ao trocar de mês.
- Confirmar que tarefas armazenam `weekStartDate`, sem número de semana duplicado.
- Confirmar que componentes não acessam repositórios ou storage diretamente.

### Estados e erros

- Todos os CRUDs devem ter carregamento, erro e prevenção de ação duplicada.
- Falha de persistência não pode deixar estado otimista incorreto.
- Troca rápida de mês não pode exibir dados do período anterior.

### Testes

- CRUD completo de cada entidade.
- Validação e normalização de formulários.
- Semanas atravessando mês e ano.
- Concorrência e respostas atrasadas.
- Falha de leitura e escrita.

### Revisão visual e acessibilidade

- Boxes de metas e datas mantêm tamanho controlado e scroll interno.
- Calendário se ajusta sem scroll interno.
- Modais contêm foco, fecham por teclado e restauram foco.
- Tabela de tarefas permanece utilizável em viewport reduzido.

### Critérios de aceite

- Trocar o mês substitui todos os dados do planejamento.
- Tarefas aparecem na semana oficial correta.
- Não existem mocks concorrendo com dados persistidos.

### Fora do escopo

- ordenação manual;
- colaboração;
- backend.

### Checklist de conclusão

- [ ] Auditoria dos três CRUDs concluída.
- [ ] Casos de concorrência testados.
- [ ] Layout revisado.
- [ ] `context.md` atualizado.

## 6. Etapa 4 — Dashboard semanal e Kanban

**Status:** concluída — auditoria pendente.

### Objetivo

Confirmar que o Dashboard executa as tarefas planejadas para a semana selecionada, sem criar fonte de verdade paralela.

### Dependências

- Etapas 1 a 3.

### Entregas existentes a auditar

- coleção compartilhada de tarefas;
- filtro semanal exato;
- colunas `PENDING`, `DOING` e `DONE`;
- drag-and-drop persistente;
- alternativa acessível ao arraste;
- atualização otimista e rollback;
- bloqueio concorrente por tarefa;
- ordenação determinística;
- overflow interno das colunas.

### Auditoria por camada

- Confirmar igualdade exata de `weekStartDate` normalizada.
- Confirmar atualização de status pelo serviço de planejamento existente.
- Confirmar que DnD e controle acessível chamam a mesma operação.
- Confirmar rollback diante de falha.
- Confirmar bloqueio de mutações simultâneas na mesma tarefa.

### Estados e erros

- Card pendente deve indicar operação em andamento.
- Erro deve restaurar coluna e ordem determinística.
- Troca de semana durante mutação não pode contaminar a nova semana.

### Testes

- Movimento entre todas as colunas.
- Movimento sem alteração de status.
- Falha e rollback.
- Operação duplicada.
- Troca rápida de semana.
- Alternativa acessível ao drag-and-drop.

### Revisão visual e acessibilidade

- Feedback visual durante arraste.
- Colunas com dimensões controladas e scroll interno.
- Status alterável sem mouse.
- Nenhum overflow horizontal acidental em viewport móvel.

### Critérios de aceite

- O mesmo registro é refletido no Planejamento e no Dashboard.
- Mudança de status persiste e sobrevive ao recarregamento.
- Falha restaura o estado anterior.

### Fora do escopo

- ordem manual persistida;
- novos estados de tarefa;
- associação de foco com tarefa.

### Checklist de conclusão

- [ ] Fonte única confirmada.
- [ ] DnD e alternativa acessível auditados.
- [ ] Concorrência e rollback testados.
- [ ] `context.md` atualizado.

## 7. Etapa 5 — Checklist diário

**Status:** concluída — auditoria pendente.

### Objetivo

Confirmar que o checklist representa pequenas ações independentes associadas exclusivamente à data civil selecionada, preservando o histórico.

### Dependências

- Etapas 1 e 2.

### Entregas existentes a auditar

- vínculo exclusivo com `selectedDate`;
- histórico por data;
- criação, toggle, edição e exclusão;
- ordenação de concluídos e pendentes;
- atualização otimista e rollback;
- proteção contra respostas atrasadas;
- scroll interno;
- ausência de data fixa ou mock.

### Auditoria por camada

- Confirmar serviço independente do planejamento mensal.
- Confirmar snapshot único da data carregada.
- Confirmar proteção por ID de requisição.
- Confirmar ordenação por conclusão, criação e ID.
- Confirmar rollback por item.

### Estados e erros

- Carregamento, vazio, erro e retry devem ser distintos.
- Operação pendente deve bloquear duplicação no mesmo item.
- Troca de data não pode receber resposta atrasada da data anterior.

### Testes

- Histórico entre datas.
- CRUD completo.
- Ordenação determinística.
- Falha e rollback.
- Troca rápida de data.
- Operações duplicadas.

### Revisão visual e acessibilidade

- Box com tamanho controlado e scroll interno.
- Edição e toggle operáveis por teclado.
- Confirmação acessível antes da exclusão.

### Critérios de aceite

- Cada data exibe somente seus itens.
- Dias anteriores permanecem armazenados.
- Nenhum mock ou data fixa permanece no fluxo.

### Fora do escopo

- vínculo com tarefas;
- recorrência;
- ordenação manual.

### Checklist de conclusão

- [ ] Isolamento por data auditado.
- [ ] CRUD e rollback testados.
- [ ] Histórico confirmado.
- [ ] `context.md` atualizado.

## 8. Gate de auditoria das Etapas 1 a 5

Antes da Etapa 6:

- [ ] Auditorias das Etapas 1 a 5 concluídas.
- [ ] Defeitos reais corrigidos sem refatoração alheia ao escopo.
- [ ] Suíte completa aprovada.
- [ ] Lint, build e audit revisados.
- [ ] Revisão visual das três rotas concluída.
- [ ] `context.md` atualizado com a linha de base real.

## 9. Etapa 6 — Foco, Pomodoro e cronômetro

**Status:** concluída.

### Objetivo

Transformar o relógio do Header em uma sessão global de foco e persistir somente o tempo efetivamente estudado, criando a fonte de dados dos relatórios.

### Dependências

- Gate de auditoria das Etapas 1 a 5.
- Entidade, fábrica e repositório de `FocusSession` já existentes.
- Shell compartilhado para manter o timer entre rotas.

### Entregas funcionais

- Modal de foco aberto pelo relógio do Header.
- Modos Pomodoro regressivo e cronômetro crescente.
- Início, pausa, retomada, conclusão e cancelamento.
- Ciclos de foco, pausa curta e pausa longa.
- Sessão ativa global durante navegação.
- Restauração após reload.
- Persistência única de blocos de foco e cronômetros concluídos.
- Indicador discreto de sessão ativa no Header.

### Alterações por camada

**Domínio**

- Manter `FocusSession` como registro exclusivamente concluído.
- Evoluir `FocusSession` com `timeZone`, contendo o identificador IANA capturado no início da sessão.
- Adicionar funções puras para duração efetiva, pausas, fases, ciclos e formatação.
- Validar `startedAt`, `endedAt`, modo, duração positiva e timezone IANA.
- Validar o timezone tentando construir `Intl.DateTimeFormat` com o identificador recebido.

**Aplicação**

- Criar `FocusOperations` e `FocusService`.
- Expor conclusão/persistência idempotente e consulta por intervalo.
- Rejeitar sessão zerada, usuário incorreto, período invertido e conclusão duplicada.

**Infraestrutura**

- Preservar coleção versionada de `FocusSession`.
- Criar armazenamento operacional versionado separado para snapshot do timer ativo.
- Persistir no snapshot o mesmo `timeZone` capturado ao iniciar a sessão.
- Migrar sessões legadas sem timezone com o timezone IANA atual do navegador e regravá-las, tornando a decisão histórica estável.
- O snapshot não será tratado como sessão concluída nem consultado por relatórios.
- Snapshot inválido ou incompatível será descartado com segurança.

**Estado**

- Criar store global com estados `IDLE`, `RUNNING`, `PAUSED`, `COMPLETING` e `ERROR`.
- Representar modo, fase, ciclo, timestamps, pausas acumuladas e conclusão pendente.
- Derivar tempo de timestamps; ticks servem apenas para renderização.
- Impedir transições inválidas e operações duplicadas.

**Interface**

- Criar modal acessível integrado ao `AppShell`.
- Manter abas de modo disponíveis somente quando o timer estiver ocioso.
- Exibir relógio, fase, ciclo, status, controles e erros.
- Conter foco e restaurá-lo ao botão do relógio.

### Regras de negócio

- Fechar o modal não pausa nem cancela a sessão.
- Navegar entre rotas não interrompe a sessão.
- O timezone é obtido por `Intl.DateTimeFormat().resolvedOptions().timeZone` ao iniciar e permanece imutável até a conclusão ou cancelamento.
- Pausas não contam como foco.
- Cancelamento nunca cria `FocusSession`.
- Sessão com menos de um segundo efetivo não é persistida.
- Somente blocos de foco são persistidos; intervalos não alimentam relatórios.
- Pomodoro concluído é salvo automaticamente e apenas uma vez.
- Cronômetro é salvo quando o usuário escolhe concluir.
- Falha de persistência mantém uma conclusão recuperável com retry.
- O primeiro foco começa manualmente.
- Ao concluir o foco, o intervalo correspondente é selecionado automaticamente.
- O próximo bloco de foco começa somente após ação do usuário.

### Defaults dos ciclos

- foco: 25 minutos;
- pausa curta: 5 minutos;
- pausa longa: 15 minutos;
- pausa longa após quatro blocos concluídos.

Esses valores serão centralizados para substituição pelas preferências da Etapa 8. Uma sessão ativa mantém a configuração capturada no início.

### Estados e tratamento de erros

- `IDLE`: permite selecionar modo e iniciar.
- `RUNNING`: permite pausar, concluir ou cancelar.
- `PAUSED`: permite retomar, concluir ou cancelar.
- `COMPLETING`: bloqueia comandos e aguarda persistência.
- `ERROR`: preserva dados da conclusão e oferece retry ou cancelamento explícito.
- Throttling de aba não altera duração porque o valor vem do relógio.
- Reload restaura o snapshot e recalcula o tempo pelo timestamp atual.
- Reload, viagem simulada ou alteração do timezone do dispositivo não modificam o timezone já registrado no snapshot.

### Testes

- Todas as transições válidas e inválidas.
- Pausa, retomada e múltiplas pausas.
- Avanço do relógio com poucos ticks.
- Troca de foco para pausa curta e pausa longa.
- Quatro blocos concluídos.
- Cancelamento sem persistência.
- Persistência única e idempotente.
- Falha e retry.
- Restauração de snapshot.
- Snapshot inválido.
- Timezone IANA válido e inválido.
- Migração e regravação de sessão legada sem timezone.
- Reload após mudança do timezone do dispositivo.
- Navegação entre rotas.
- Fechamento e reabertura do modal.
- Teclado, foco e `Escape`.

### Revisão visual e acessibilidade

- Modal sem overflow externo em telas pequenas.
- Contraste e estados de foco visíveis.
- Status anunciado com parcimônia por tecnologia assistiva.
- Contagem visual não deve gerar anúncios a cada segundo.
- Botões devem possuir nome acessível e estado desabilitado coerente.

### Critérios de aceite

- Uma sessão concluída gera exatamente um `FocusSession`.
- `durationSeconds` representa somente tempo efetivo.
- Pausas e intervalos não aparecem nos relatórios futuros.
- Sessão ativa sobrevive à navegação e ao reload.
- O registro concluído contém o timezone IANA capturado no início.
- Erro de persistência não perde silenciosamente a conclusão.

### Fora do escopo

- associação entre sessão e tarefa/checklist;
- relatório funcional;
- edição de preferências pela interface;
- autenticação.

### Checklist de conclusão

- [x] Serviço e regras puras implementados.
- [x] Store e snapshot operacional implementados.
- [x] Modal e Header integrados.
- [x] Testes de tempo e idempotência aprovados.
- [x] Revisão visual e acessível concluída.
- [x] Verificações globais aprovadas.
- [x] `context.md` e roadmap atualizados.

## 10. Etapa 7 — Relatórios funcionais

**Status:** concluída.

### Objetivo

Substituir integralmente os dados demonstrativos de `/relatorio` por métricas derivadas das sessões de foco persistidas.

### Dependências

- Etapa 6 concluída.
- Fonte confiável de `FocusSession`.
- Estado temporal compartilhado.

### Entregas funcionais

- Foco mensal e comparação com o mês anterior.
- Foco semanal e comparação com a semana anterior.
- Foco diário e percentual da meta.
- Dias que atingiram a meta.
- Maior streak dentro do mês.
- Melhor dia do mês.
- Gráfico derivado dos dados reais.
- Estados de carregamento, vazio, erro e retry.

### Alterações por camada

**Domínio**

- Adicionar funções puras para recortar sessões por intervalo.
- Dividir segundos entre dias civis segundo o `timeZone` IANA imutável de cada sessão quando ela atravessar meia-noite.
- Agregar por dia, semana oficial e mês.
- Calcular comparação, meta, streak e melhor dia.

**Aplicação**

- Criar serviço de relatórios que consulta sessões e produz um único snapshot coerente.
- Consultar período atual e anterior necessários para todas as métricas.
- Manter segundos internamente e formatar somente na apresentação.

**Contrato e infraestrutura**

- Evoluir a consulta de sessões para usar interseção temporal: `startedAt < fim` e `endedAt > início`.
- Garantir que sessões iniciadas fora do período, mas ainda ativas dentro dele, sejam incluídas.
- Construir uma janela UTC segura que cubra os offsets IANA aplicáveis e descartar, na agregação, parcelas fora do período civil solicitado.
- Manter isolamento por usuário.

**Estado e interface**

- Criar store de relatório por período selecionado.
- Proteger contra respostas atrasadas ao mudar mês, semana ou dia.
- Conectar cards, gráficos e insights ao mesmo snapshot.
- Remover constantes demonstrativas.
- Oferecer alternativa textual ou tabular aos gráficos.

### Regras métricas

- Foco mensal: mês civil selecionado versus mês civil anterior.
- Foco semanal: semana oficial selecionada versus semana imediatamente anterior.
- Foco diário: `selectedDate` versus meta diária.
- Meta padrão: 120 minutos até a Etapa 8.
- Um dia atinge a meta quando totaliza ao menos a quantidade configurada.
- Streak considera somente dias dentro do mês apresentado.
- Melhor dia é o de maior duração; empate favorece a data mais antiga.
- Dias sem sessões aparecem com zero no gráfico.
- Pausas nunca são contabilizadas.
- Sessões atravessando meia-noite são divididas pelos dias civis afetados.
- Cada sessão é agregada com seu próprio timezone capturado; mudar o fuso atual do dispositivo não redistribui o histórico.
- Se período anterior e atual forem zero, comparação é neutra.
- Se o anterior for zero e o atual positivo, mostrar crescimento sem percentual infinito.
- Caso contrário, usar variação percentual normal.

### Estados e tratamento de erros

- Loading inicial com skeleton coerente com o layout.
- Estado vazio sem números demonstrativos.
- Erro com retry do snapshot completo.
- Troca rápida de período invalida a requisição anterior.
- Falha parcial não mistura métricas de períodos diferentes.

### Testes

- Sessão dentro de um dia.
- Sessão atravessando meia-noite.
- Limites de semana, mês e ano.
- Datas em horário de verão.
- UTC, offsets positivos e negativos e transições de DST.
- Viagem simulada após a persistência da sessão.
- Sessão legada migrada com timezone.
- Comparação com zero.
- Meta exata e acima da meta.
- Streak com lacunas e nos limites do mês.
- Empate de melhor dia.
- Dias sem sessão.
- Erro de repositório e retry.
- Resposta atrasada após troca de período.

### Revisão visual e acessibilidade

- Preservar o design da rota.
- Gráficos devem ter nomes, legendas e equivalência textual.
- Cores não podem ser o único meio de comunicar aumento ou queda.
- Layout deve funcionar em desktop e mobile sem truncar métricas essenciais.

### Critérios de aceite

- Nenhum dado demonstrativo permanece.
- Soma das parcelas por dia é igual à duração total recortada das sessões.
- Todas as métricas respondem ao estado temporal correto.
- Comparações de período não produzem `Infinity`, `NaN` ou resultados ambíguos.

### Fora do escopo

- exportação de relatórios;
- métricas não descritas no contexto do produto;
- associação com tarefas;
- compartilhamento social.

### Checklist de conclusão

- [x] Consulta por interseção implementada.
- [x] Agregações e métricas testadas.
- [x] Mocks removidos.
- [x] Acessibilidade dos gráficos revisada.
- [x] Verificações globais aprovadas.
- [x] `context.md` e roadmap atualizados.

## 11. Etapa 8 — Preferências e perfil local

**Status:** concluída.

### Objetivo

Disponibilizar configurações locais funcionais para foco, relatórios, aparência e nome de exibição, sem simular autenticação antes da Etapa 9.

### Dependências

- Etapas 6 e 7 concluídas.
- Entidade e repositório de `UserPreferences` existentes.

### Entregas funcionais

- Rota `/configuracoes` acessível pelo ícone de perfil.
- Nome de exibição local.
- Tema claro, escuro ou do sistema.
- Meta diária de foco.
- Durações de foco, pausa curta e pausa longa.
- Quantidade de focos antes da pausa longa.
- Timezone IANA padrão usado por novas sessões.
- Feedback de salvamento e retry.

### Alterações por camada

**Domínio e schema**

- Evoluir `UserPreferences` para incluir pausa longa e tamanho do ciclo.
- Adicionar preferência de timezone IANA para novas sessões, inicializada com o timezone atual do navegador.
- Criar versão de schema e migração explícita com defaults.
- Manter validação independente da interface.

**Aplicação**

- Criar serviço de preferências para carregar defaults, validar e salvar.
- Criar operação de atualização do nome de exibição local.
- Não expor armazenamento aos componentes.

**Estado**

- Criar store carregado uma vez para o usuário ativo.
- Expor preferências atuais, estado de salvamento, erro e retry.
- Aplicar mudanças ao Pomodoro somente quando não houver ciclo ativo.

**Interface**

- Criar formulário controlado em `/configuracoes`.
- Ligar ícone de perfil à rota.
- Aplicar tema no shell e reagir a `prefers-color-scheme`.
- Explicar que autenticação será habilitada posteriormente.

### Defaults e validações

- meta diária: 120 minutos, intervalo de 1 a 1.440;
- foco: 25 minutos, intervalo de 1 a 180;
- pausa curta: 5 minutos, intervalo de 1 a 60;
- pausa longa: 15 minutos, intervalo de 1 a 60;
- pausa longa a cada quatro focos, intervalo de 1 a 12;
- tema inicial: sistema;
- nome obrigatório após `trim`.

### Regras de negócio

- Uma sessão ativa preserva as durações capturadas no início.
- Alterar o timezone padrão afeta somente sessões futuras e nunca regrava sessões históricas.
- Novas preferências valem para o próximo ciclo ocioso.
- Relatórios usam a meta atual para recalcular os períodos exibidos.
- Tema `SYSTEM` acompanha alterações do sistema.
- Não haverá senha, email, logout ou autenticação fictícios em storage local.

### Estados e tratamento de erros

- Defaults são usados quando não há registro persistido.
- Migração inválida deve manter defaults seguros e comunicar o problema.
- Falha ao salvar preserva o formulário e permite retry.
- Submissões duplicadas são bloqueadas.
- Tema anterior permanece ativo se a preferência não puder ser salva.

### Testes

- Defaults.
- Todos os limites de validação.
- Migração da versão anterior.
- Falha de leitura e escrita.
- Tema claro, escuro e sistema.
- Mudança de `prefers-color-scheme`.
- Preferência alterada durante sessão ativa.
- Alteração de timezone com histórico existente e sessão ativa.
- Integração com próximo Pomodoro e relatórios.

### Revisão visual e acessibilidade

- Labels e mensagens associados aos campos.
- Erros navegáveis por teclado e anunciados.
- Contraste válido nos três modos de tema.
- Formulário utilizável em telas pequenas.
- Evitar flash de tema incorreto durante inicialização.

### Critérios de aceite

- Preferências sobrevivem ao reload.
- Timer e relatórios usam as configurações corretas.
- Tema acompanha a escolha do usuário.
- Nenhuma ação falsa de autenticação é apresentada.

### Fora do escopo

- conta real;
- senha e logout;
- sincronização entre dispositivos;
- preferências não listadas.

### Checklist de conclusão

- [x] Migração de schema implementada e testada.
- [x] Serviço, store e rota concluídos.
- [x] Integrações com foco e relatório verificadas.
- [x] Temas revisados visualmente.
- [x] Verificações globais aprovadas.
- [x] `context.md` e roadmap atualizados.

### Relatório de conclusão — 2026-08-09

**Entregas e decisões técnicas**

- `UserPreferences` evoluído com nome local, pausa longa, tamanho do ciclo e timezone IANA; a coleção possui schema próprio v2 e migra explicitamente registros v1 sem alterar as demais coleções.
- Serviço e store centralizam defaults, validação, leitura, salvamento, erro e retry; componentes não acessam o storage.
- Rota `/configuracoes`, links no perfil e menu, formulário responsivo e feedback de salvamento implementados; logout fictício removido.
- Tema claro, escuro e do sistema aplicado no shell, com listener de `prefers-color-scheme` e inicialização anterior à hidratação.
- Cada novo ciclo captura durações, tamanho do ciclo e timezone; sessões ativas preservam a configuração capturada. Relatórios recalculam usando a meta atual.

**Critérios de aceite**

- [x] Preferências persistem e sobrevivem a reload pelo repositório local versionado.
- [x] Timer usa a configuração capturada no início e relatório usa a meta atual.
- [x] Tema acompanha `LIGHT`, `DARK` e `SYSTEM`, inclusive mudanças do sistema.
- [x] Não há senha, email, logout ou autenticação fictícia na interface local.

**Qualidade e revisão**

- `npm run test:run`: 84 testes aprovados em 24 arquivos.
- `npm run lint`: aprovado.
- `npm run build`: aprovado, incluindo geração estática de `/configuracoes`.
- `npm audit`: zero vulnerabilidades conhecidas.
- HTTP 200 em `/configuracoes`; revisão headless em 1440×1100 e 500×1200.

**Problemas encontrados, desvios e riscos**

- O primeiro build encontrou inferência literal indevida em `FOCUS_DEFAULTS.longBreakEvery`; o tipo foi explicitado e o build passou.
- A primeira revisão mobile encontrou overflow horizontal no Header/formulário; larguras mínimas e espaçamento responsivo foram corrigidos.
- O warning não bloqueante de módulo em `tailwind.config.ts` permanece, já existente e fora do escopo funcional.
- O nome local foi mantido em `UserPreferences`, evitando entidade, email ou conta fictícia antes da autenticação.

**Pendências e recomendação**

- Pendência não bloqueante: ampliar testes de interface automatizados na Etapa 10.
- Recomendação para iniciar a Etapa 9.1: **SIM**, pois contratos, preferências e integrações locais estão estabilizados.

## 12. Etapa 9 — Autenticação, backend e sincronização

**Status:** concluída — Gates 9.1 a 9.5 aprovados; Etapa 10 não iniciada.

### Objetivo

Substituir o usuário técnico e a persistência exclusivamente local por contas reais, Postgres e sincronização entre dispositivos, preservando os contratos da aplicação.

### Estratégia de execução

A Etapa 9 será executada incrementalmente em cinco subetapas. Apenas uma subetapa pode permanecer em execução por vez, e cada uma deve atender seus próprios critérios de aceite, testes, lint e build antes da seguinte.

O agente não pode antecipar implementação pertencente a uma subetapa posterior, salvo a menor alteração necessária para preservar um contrato ou preparar uma interface explicitamente prevista. A Etapa 9 somente será considerada concluída após as cinco subetapas.

### Dependências

- Etapas 6 a 8 concluídas e contratos estabilizados.
- Projeto Supabase e ambientes definidos.
- ADRs aprovados antes das mudanças estruturais.

### Decisões arquiteturais fixadas

- Supabase Postgres e Auth.
- Row Level Security em todas as tabelas do usuário.
- SDK oficial do Supabase.
- Email/senha e Google OAuth.
- Next.js 16 como aplicação.
- Vercel como destino de hospedagem.
- Importação local somente após confirmação.
- Cache local e fila de mutações offline.

### ADRs obrigatórios

Criar em `docs/decisions/`:

- autenticação e ciclo de sessão;
- modelo de dados remoto;
- repositórios remotos e composição;
- importação de dados locais;
- cache, fila offline e idempotência;
- detecção e resolução de conflitos.

### Etapa 9.1 — Supabase, schema remoto e segurança

**Objetivo:** criar a infraestrutura remota reproduzível e segura sem alterar ainda o comportamento principal da aplicação.

**Entregas**

Criar tabelas equivalentes a:

- `profiles`;
- `user_preferences`;
- `monthly_goals`;
- `important_dates`;
- `tasks`;
- `daily_checklist_items`;
- `focus_sessions`.

Regras do modelo:

- IDs UUID.
- `user_id` ligado ao usuário autenticado.
- Timestamps gerados e validados no servidor.
- Constraints equivalentes aos validadores do domínio.
- Índices por usuário e períodos consultados.
- RLS com `auth.uid() = user_id`.
- Nenhuma tabela funcional acessível anonimamente.
- `focus_sessions.time_zone` IANA obrigatório.
- Metadados de revisão ou `updated_at` confiável para conflitos.
- Migrations versionadas e compatíveis com rollback de aplicação.

**Segurança**

- Usar projetos/ambientes Supabase separados para desenvolvimento, teste e produção.
- Nunca expor service role ou credencial administrativa no navegador.
- Testar políticas RLS diretamente.
- Evitar logs com conteúdo de tarefas, checklist ou tokens.
- Validar constraints, relacionamentos, índices e políticas por migration reproduzível.

**Testes e gate**

- Recriar um banco vazio exclusivamente pelas migrations.
- Validar constraints e índices necessários às consultas.
- Comprovar que um usuário não consegue ler, criar, atualizar ou excluir registros de outro usuário.
- Confirmar que nenhuma credencial administrativa chega ao bundle do navegador.

**Gate 9.1:** o schema remoto deve ser totalmente reproduzível por migrations e os testes devem comprovar isolamento entre usuários. Somente então a Etapa 9.2 pode começar.

### Etapa 9.2 — Autenticação

**Objetivo:** substituir o usuário técnico/local por uma identidade autenticada, sem migrar dados locais ainda.

**Entregas**

Implementar:

- cadastro por email e senha;
- verificação de email;
- login por email e senha;
- login com Google;
- recuperação e redefinição de senha;
- logout real;
- renovação e expiração de sessão;
- proteção de rotas;
- redirecionamento seguro após autenticação;
- mensagens que não revelem indevidamente a existência de contas.

Usuários autenticados apenas pelo Google não terão alteração de senha local como ação principal. Contas com senha usarão o fluxo seguro de recuperação.

Dados locais não serão importados, apagados ou automaticamente vinculados durante esta subetapa.

**Testes e gate**

- Cadastro, confirmação de email, login, Google OAuth, recuperação, redefinição e logout.
- Renovação, expiração e recuperação de sessão.
- Proteção de rotas e redirecionamentos seguros.
- Troca de duas contas no mesmo navegador sem vazamento de estado.
- Mensagens de erro sem enumeração indevida de contas.

**Gate 9.2:** o usuário deve conseguir criar conta, autenticar, renovar a sessão e sair sem vazamento de dados ou acesso entre contas. Somente então a Etapa 9.3 pode começar.

### Etapa 9.3 — Repositórios remotos

**Objetivo:** fazer todos os fluxos funcionarem online sobre Supabase, preservando a arquitetura existente.

**Entregas**

- Criar implementações Supabase dos contratos existentes.
- Selecionar implementação local ou remota na composição.
- Proibir seleção de infraestrutura em componentes.
- Preservar serviços e stores quando os contratos forem suficientes.
- Aplicar consulta de foco por interseção.
- Mapear erros remotos para erros de aplicação.
- Cancelar ou ignorar respostas obsoletas.
- Limpar snapshots de um usuário antes de expor dados de outro.
- Operar primeiro em modo exclusivamente online; indisponibilidade de rede deve ser comunicada sem introduzir ainda fila de sincronização.

**Testes e gate**

- CRUD remoto de todas as entidades.
- Consultas de mês, semana, dia e interseção temporal de foco.
- Mapeamento padronizado de falhas remotas.
- Proteção contra respostas obsoletas.
- Verificação de que componentes e stores não importam o SDK Supabase nem acessam banco diretamente.

**Gate 9.3:** com usuário autenticado e conexão disponível, todos os fluxos devem operar pelos repositórios Supabase sem depender diretamente do armazenamento local. O modo exclusivamente online deve estar estável e testado antes de qualquer sincronização offline.

### Etapa 9.4 — Importação dos dados locais

**Objetivo:** importar com consentimento os dados válidos do usuário local para a conta autenticada de forma idempotente e retomável.

**Estados obrigatórios**

- `NOT_STARTED` — importação nunca planejada;
- `PLANNED` — inventário validado e aguardando confirmação;
- `IMPORTING` — operação em andamento;
- `COMPLETED` — todos os registros necessários confirmados remotamente;
- `PARTIALLY_FAILED` — parte da operação falhou e pode ser retomada.

Após a primeira autenticação:

1. detectar coleções locais válidas;
2. apresentar contagem por tipo;
3. oferecer exportação de segurança;
4. solicitar confirmação explícita;
5. gerar plano idempotente de importação;
6. preservar IDs sem conflito;
7. reatribuir `userId` à conta autenticada;
8. enviar registros em lotes controlados;
9. registrar progresso retomável;
10. confirmar contagens remotas;
11. marcar migração concluída;
12. manter backup local até confirmação de sucesso;
13. importar `FocusSession` somente com timezone IANA já capturado ou migrado.

Cancelar mantém os dados intactos. Falha parcial pode ser retomada sem duplicação. A chave legada continua fora da migração automática por não possuir usuário e regra semanal confiáveis.

A implementação não pode modificar nem apagar dados locais antes de confirmar que toda a operação remota necessária foi concluída. Uma nova tentativa deve reutilizar o plano e as chaves idempotentes existentes.

**Testes e gate**

- Inventário e confirmação explícita.
- Cancelamento sem alteração local ou remota indevida.
- Importação integral e confirmação de contagens.
- Falha parcial e retomada.
- Sessão de foco legada com timezone migrado.
- Execução repetida sem registros duplicados.

**Gate 9.4:** executar duas vezes o processo de importação deve produzir o mesmo estado remoto que executá-lo uma única vez. Somente então a Etapa 9.5 pode começar.

### Etapa 9.5 — Offline e sincronização

**Objetivo:** permitir leitura e mutações offline com sincronização segura após o comportamento exclusivamente online estar estável.

Nenhuma implementação de sincronização pode ser criada antes da conclusão do Gate 9.3 e nenhuma ativação para usuários pode ocorrer antes da conclusão do Gate 9.4.

**Entregas**

Implementar:

- leitura do último snapshot sem rede;
- criação e alteração offline;
- fila persistente isolada por usuário;
- sincronização ao recuperar conexão;
- IDs gerados no cliente;
- operações idempotentes;
- tombstones para exclusões até confirmação;
- estados explícitos `ONLINE`, `SYNCING`, `OFFLINE` e `ERROR`;
- retry exponencial limitado;
- botão de retry manual;
- limpeza segura na troca de conta.

**Política de conflitos**

- Nenhum merge de campos ocorre automaticamente na primeira versão.
- Conflitos preservam versão-base, alteração local e versão remota até decisão explícita.
- “Manter remoto” descarta conscientemente a intenção local; “Aplicar minha versão” cria nova operação baseada na revisão remota.
- Exclusão remota nunca é revertida silenciosamente; recriação compatível usa novos identificadores e nova operação.
- Todo conflito é apresentado ao usuário em interface acessível e isolada pela identidade autenticada.
- Nenhum conflito pode descartar silenciosamente conteúdo local.

**Estados e tratamento de erros**

- Sessão expirada leva ao fluxo de reautenticação sem expor dados de outra conta.
- Logout com fila pendente exige sincronização ou confirmação consciente para manter a fila local isolada.
- Falha de OAuth retorna a uma tela segura com retry.
- Falha parcial de importação conserva checkpoint.
- Indisponibilidade do backend ativa o modo offline.
- Erros de RLS são tratados como falha de autorização e registrados sem dados privados.

**Testes e gate**

- Leitura do snapshot sem rede.
- Criação, atualização e exclusão offline.
- Retry, idempotência e tombstones.
- Conflitos de campos e exclusão.
- Recuperação de conexão.
- Logout com fila pendente e troca de usuário.
- Equivalência entre operações executadas online e offline/sincronizadas.

**Gate 9.5:** o mesmo conjunto de operações realizado offline e posteriormente sincronizado deve produzir estado funcionalmente equivalente às operações online, respeitando as regras de conflito.

### Auditoria transversal da Etapa 9

- Validar redirect URLs e origem de callbacks.
- Aplicar e verificar cabeçalhos de segurança adequados.
- Reexecutar RLS e acesso cruzado entre usuários.
- Confirmar isolamento de cache, snapshot e fila por conta.
- Executar a suíte completa, lint, build e audit após cada subetapa e novamente ao final.

### Revisão visual e acessibilidade

- Formulários de autenticação completos por teclado.
- Erros claros sem vazamento de informação.
- Estados offline e sincronização compreensíveis sem depender somente de cor.
- Importação apresenta impacto, progresso e resultado.
- Fluxos funcionam em mobile.

### Critérios de aceite

- Dois usuários não acessam dados um do outro, inclusive por chamadas diretas.
- Dados sincronizam entre dois dispositivos.
- Operações offline são enviadas uma única vez.
- Importação local é explícita, retomável e não duplicadora.
- Componentes continuam independentes do Supabase.
- Cada Gate 9.1 a 9.5 foi verificado e documentado individualmente.

### Fora do escopo

- colaboração em tempo real entre usuários;
- organizações/equipes;
- compartilhamento público;
- migração automática da chave legada.

### Checklist de conclusão

- [x] ADRs aprovados.
- [x] Gate 9.1 aprovado.
- [x] Gate 9.2 aprovado.
- [x] Gate 9.3 aprovado.
- [x] Gate 9.4 aprovado.
- [x] Gate 9.5 aprovado.
- [x] Auditoria de segurança concluída.
- [x] Verificações globais aprovadas.
- [x] `context.md` e roadmap atualizados.

## 13. Etapa 10 — Acabamento e entrega

**Status:** não iniciada.

### Objetivo

Preparar o Study Board para produção com qualidade global, testes ponta a ponta, observabilidade, segurança operacional, deploy e estratégia de recuperação.

### Dependências

- Etapa 9 concluída.
- Ambientes Supabase e Vercel disponíveis.
- Todos os fluxos funcionais estabilizados.

### Entregas funcionais e de qualidade

- Revisão global de responsividade, overflow e acessibilidade.
- Tratamento global de erros e estados offline.
- Suíte E2E com Playwright.
- Observabilidade no cliente e servidor.
- Pipeline de preview e produção.
- Backups e restauração testados.
- Documentação operacional e de desenvolvimento.
- Checklist de lançamento e rollback.

### Classificação das entregas

Cada entrega da Etapa 10 será classificada como `RELEASE_GATE` ou `POST_RELEASE`.

**RELEASE_GATE**

- responsividade, overflow e acessibilidade;
- fluxos críticos no Playwright;
- RLS e isolamento entre usuários;
- tratamento global de erros e estados offline;
- migrations e variáveis de ambiente;
- HTTPS e cabeçalhos de segurança;
- captura básica de erros em produção;
- backup e teste de restauração;
- rollback da aplicação;
- documentação de setup e deploy;
- performance básica;
- testes unitários, integrados e E2E;
- validação dos navegadores suportados;
- registro de limitações conhecidas.

**POST_RELEASE**

- dashboards sofisticados de observabilidade;
- métricas detalhadas de falha de sincronização;
- alertas não críticos;
- análises avançadas de performance;
- refinamentos adicionais de telemetria.

Um item `POST_RELEASE` não bloqueia o primeiro lançamento quando todos os `RELEASE_GATE` estiverem concluídos. Risco conhecido de segurança, integridade ou perda de dados sempre bloqueia o lançamento, independentemente da classificação. Captura básica de erros em produção é obrigatória.

### Qualidade global

Revisar:

- responsividade;
- overflow;
- navegação por teclado;
- leitores de tela;
- contraste;
- estados de foco;
- mensagens e feedback;
- estados vazios e de erro;
- comportamento offline;
- performance de carregamento e interação;
- privacidade de dados.

### Testes E2E

Adicionar Playwright para:

- cadastro, verificação e login;
- Google OAuth em ambiente apropriado ou estratégia de mock controlada;
- planejamento mensal;
- criação e movimentação de tarefa;
- checklist diário;
- sessão de foco;
- relatórios;
- preferências;
- importação local;
- uso offline e sincronização;
- recuperação após erro.

### Observabilidade

Configurar como `RELEASE_GATE`:

- captura de erros do cliente e servidor;
- logs estruturados sem dados sensíveis;
- monitoramento de disponibilidade;
- alertas críticos;
- identificação de versão e deploy;
- política de retenção e privacidade.

Dashboards sofisticados, métricas detalhadas de sincronização, alertas não críticos e telemetria avançada permanecem `POST_RELEASE`.

Conteúdo de tarefas, descrições, checklist, tokens e credenciais não pode ser enviado à telemetria.

### Produção

Adotar Vercel + Supabase com:

- ambientes local, preview e produção;
- variáveis separadas;
- migrations versionadas;
- checks obrigatórios antes do deploy;
- preview por pull request;
- produção somente após gates;
- domínio e HTTPS;
- cabeçalhos de segurança;
- backup automatizado;
- restauração testada;
- rollback de aplicação;
- migrations retrocompatíveis durante rollout.

### Performance

- Medir bundle e registrar uma linha de base como `RELEASE_GATE`.
- Evitar renderizações por tick fora dos componentes que exibem o timer.
- Carregar gráficos progressivamente.
- Confirmar uso dos índices remotos.
- Adotar paginação ou janelas temporais quando necessário.
- Testar viewport móvel, CPU reduzida e rede lenta.
- Evitar regressões relevantes de interação e carregamento antes do release.
- Manter análises avançadas e otimizações não bloqueantes como `POST_RELEASE`.

### Estados e tratamento de erros

- Criar fronteiras globais de erro adequadas ao App Router.
- Oferecer recuperação sem reload quando possível.
- Exibir manutenção/indisponibilidade sem apagar cache local.
- Registrar erros técnicos com correlação, sem exibir detalhes sensíveis.
- Definir comportamento seguro durante deploy incompatível ou migration pendente.

### Testes e validações finais

- Suíte unitária, integração e E2E.
- RLS e isolamento entre usuários.
- Recuperação de backup.
- Rollback de aplicação.
- Acessibilidade automatizada e manual.
- Navegadores suportados.
- Rede offline/lenta.
- Carga de dados crescente.
- Audit de dependências.

### Revisão visual e acessibilidade

- Revisar todas as rotas em desktop e mobile.
- Verificar zoom, texto ampliado e navegação sem mouse.
- Garantir que modais contenham e restaurem foco.
- Verificar gráficos e indicadores sem dependência exclusiva de cor.
- Corrigir overflow sem descaracterizar o design.

### Critérios de aceite

- Fluxos críticos E2E passam em ambiente equivalente à produção.
- Restauração de backup foi executada com sucesso.
- Alertas e erros podem ser correlacionados a uma versão.
- Aplicação permanece utilizável em mobile e com teclado.
- Documentação permite configurar, testar, implantar e reverter a aplicação.
- Todos os itens `RELEASE_GATE` estão concluídos e nenhum risco conhecido de segurança, integridade ou perda de dados permanece aberto.
- Pendências `POST_RELEASE` estão registradas e priorizadas sem bloquear o lançamento.

### Fora do escopo

- novas funcionalidades de produto não descritas nas etapas anteriores;
- métricas adicionais sem decisão de produto;
- refatorações estéticas sem ganho mensurável.

### Checklist de conclusão

- [ ] Todos os itens `RELEASE_GATE` aprovados.
- [ ] Revisão global concluída.
- [ ] Playwright cobrindo fluxos críticos.
- [ ] Observabilidade ativa e validada.
- [ ] Preview e produção configurados.
- [ ] Backup e restauração testados.
- [ ] Rollback documentado e testado.
- [ ] Documentação final atualizada.
- [ ] Checklist de lançamento aprovado.
- [ ] Etapa marcada como “concluída para lançamento”.
- [ ] Melhorias `POST_RELEASE` registradas separadamente.

## 14. Ordem de execução e gates

A ordem é fixa:

1. auditar as Etapas 1 a 5;
2. executar a Etapa 6;
3. executar a Etapa 7;
4. executar a Etapa 8;
5. executar a Etapa 9.1 — Supabase, schema remoto e segurança;
6. executar a Etapa 9.2 — Autenticação;
7. executar a Etapa 9.3 — Repositórios remotos;
8. executar a Etapa 9.4 — Importação dos dados locais;
9. executar a Etapa 9.5 — Offline e sincronização;
10. concluir os itens `RELEASE_GATE` da Etapa 10;
11. executar os itens `POST_RELEASE` da Etapa 10 conforme prioridade.

Nenhuma subetapa da Etapa 9 pode começar enquanto o gate da anterior estiver pendente. A aplicação offline não pode ser implementada antes da estabilização do comportamento exclusivamente online.

Dependências obrigatórias:

- relatórios dependem das sessões de foco;
- preferências refinam foco e relatórios;
- backend depende dos contratos estabilizados;
- sincronização depende de autenticação e modelo remoto;
- acabamento e entrega dependem dos fluxos funcionais completos.
- itens `POST_RELEASE` não bloqueiam o lançamento, mas riscos de segurança, integridade ou perda de dados sempre bloqueiam.

Cada gate exige um relatório com:

- arquivos alterados;
- entregas e decisões técnicas relevantes;
- testes executados e resultado de lint, build e audit;
- revisão visual e acessível;
- critérios de aceite verificados individualmente;
- desvios do roadmap e justificativas;
- riscos técnicos introduzidos ou remanescentes;
- pendências encontradas;
- recomendação explícita `SIM` ou `NÃO` sobre iniciar a próxima etapa, com justificativa.

## 15. Assunções fixadas

- As Etapas 1 a 5 serão auditadas, não reimplementadas.
- Sessões de foco são globais ao shell.
- Fechar o modal não interrompe a sessão.
- Pomodoro concluído é salvo automaticamente.
- Cancelamento não persiste sessão.
- Pausas não são armazenadas como foco.
- O Pomodoro inclui foco, pausa curta e pausa longa após quatro ciclos.
- Instantes são persistidos em UTC; datas civis nunca sofrem conversão UTC implícita.
- Cada sessão captura um timezone IANA imutável no início.
- Sessões atravessando períodos são divididas por dia civil segundo o timezone da própria sessão.
- Alterar o timezone atual ou padrão não redistribui sessões históricas.
- A meta diária inicial é 120 minutos.
- A associação entre foco, tarefas e checklist permanece fora do escopo.
- A Etapa 9 usa Supabase, email/senha e Google OAuth.
- A Etapa 9 é executada sequencialmente pelas subetapas 9.1 a 9.5.
- Dados locais são importados somente após confirmação.
- O modo offline permite leitura e mutações com fila local.
- A produção usa Vercel + Supabase.
- Todos os `RELEASE_GATE` são obrigatórios; melhorias `POST_RELEASE` não bloqueiam o primeiro lançamento.
- O perfil local não simula senha ou logout antes da autenticação real.

## 16. Registro de progresso

Ao iniciar ou finalizar uma etapa, acrescentar uma entrada no topo desta seção.

| Data | Etapa | Mudança de status | Resumo | Referência |
| --- | --- | --- | --- | --- |
| 2026-08-09 | Etapa 9.5 / Etapa 9 | em validação → concluída | Offline por identidade, replay transacional idempotente, conflitos explícitos e logout com fila aprovados. pgTAP 63/63 local/remoto, Vitest 137/137, RLS, schema lint, build, audit, revisão visual/acessível e Security Advisor confirmados. Etapa 10 não iniciada. | `docs/reports/stage-9-5.md` |
| 2026-08-09 | Etapa 9.4 | não iniciada → concluída | Inventário local somente-leitura, confirmação explícita, hash imutável, plano/checkpoint por identidade, RPC idempotente, RLS e ledger de proveniência implementados. Migrations aplicadas local/remoto; pgTAP 9.4 13/13 em ambos. Etapa 9.5 não iniciada. | `docs/reports/stage-9-4.md` |
| 2026-08-09 | Etapa 9.3 | não iniciada → concluída | Repositórios Supabase, composição por identidade, fluxos funcionais online, isolamento de snapshot e invalidação de respostas antigas concluídos; CRUD e RLS locais/remotos, 105 testes, lint, build, audit e validação visual aprovados. Etapa 9.4 não iniciada. | `docs/reports/stage-9-3.md` |
| 2026-08-09 | Etapa 9.2 | bloqueada → concluída | Google OAuth local/remoto, email/senha, confirmação SSR, recovery, logout, rotas protegidas, troca de contas e regressões aprovados. Advisor com 0 erros; a única advertência, Leaked Password Protection, exige plano Pro e foi aceita como limitação documentada do plano Free, com mitigação de senha mínima de oito caracteres comprovada. Etapa 9.3 não iniciada. | `docs/reports/stage-9-2.md` |
| 2026-08-09 | Etapa 9.2 | em execução → bloqueada | Auth SSR, email/senha, confirmação, recovery, logout, renovação, proteção de rotas e quarentena local implementados; Google remoto desabilitado e validações reais com email/Google remotos pendentes. | `docs/reports/stage-9-2.md` |
| 2026-08-09 | Etapa 9.2 | não iniciada → em execução | Implementação da autenticação iniciada após aprovação explícita do Gate 9.1 e do plano. | `docs/roadmap.md` |
| 2026-08-09 | Etapa 9.1 | bloqueada → concluída | Projeto remoto validado; três migrations aplicadas; rebuild local aprovado; pgTAP local e remoto com 24 testes; isolamento CRUD entre usuários comprovado; lint, advisor de segurança, suíte, build e audit aprovados. Etapa 9.2 permanece não iniciada. | `docs/reports/stage-9-1.md` |
| 2026-08-09 | Etapa 9.1 | em execução → bloqueada | Schema, RLS, índices, configuração local, pgTAP e ADRs preparados; sem projeto/credenciais Supabase ou CLI/Docker disponíveis para recriar o banco e comprovar isolamento entre dois usuários. Gates 9.2–9.5 não iniciados conforme ordem obrigatória. | `supabase/` e `docs/decisions/` |
| 2026-08-09 | Etapa 9.1 | não iniciada → em execução | Infraestrutura reproduzível e decisões arquiteturais da Etapa 9 iniciadas após confirmação da conclusão da Etapa 8. | `docs/roadmap.md` |
| 2026-08-09 | Etapa 8 | em execução → concluída | Preferências locais versionadas, perfil, temas, configurações de foco/timezone e integração com relatórios concluídos; 84 testes, lint, build e audit aprovados. | `docs/roadmap.md` |
| 2026-08-09 | Etapa 8 | não iniciada → em execução | Implementação de preferências e perfil local iniciada. | `docs/roadmap.md` |
| 2026-08-09 | Etapa 7 | em execução → concluída | Relatórios derivados das sessões reais, divisão por dia civil e timezone IANA, métricas, gráfico acessível, estados completos e proteção contra respostas atrasadas; 73 testes, lint, build e audit aprovados. | `docs/roadmap.md` |
| 2026-08-09 | Etapa 7 | não iniciada → em execução | Implementação dos relatórios funcionais iniciada. | `docs/roadmap.md` |
| 2026-08-09 | Etapa 6 | em execução → concluída | Pomodoro e cronômetro globais, snapshot restaurável, persistência idempotente com timezone IANA e modal acessível implementados; 63 testes, lint, build e audit aprovados. | `docs/roadmap.md` |
| 2026-08-09 | Etapa 6 | não iniciada → em execução | Implementação de foco, Pomodoro e cronômetro iniciada. | `docs/roadmap.md` |
| 2026-08-09 | Roadmap | refinado | Semântica temporal e timezone IANA definidos; Etapa 9 dividida; release gates e princípio de implementação mínima adicionados. | `docs/roadmap.md` |
| 2026-08-09 | Roadmap | criado | Planejamento detalhado das Etapas 1 a 10 consolidado. | `docs/roadmap.md` |
