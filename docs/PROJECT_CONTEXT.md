Study Board — Contexto do Produto
Visão geral

Study Board é uma aplicação de organização pessoal de estudos e tarefas.

O produto é baseado no fluxo:

Planejamento mensal → organização semanal → execução diária → registro de foco → relatórios.

O objetivo não é ser apenas um Kanban. O Kanban é a interface principal de execução das tarefas planejadas anteriormente.

1. Planejamento mensal

O planejamento é feito por mês.

Cada mês possui informações independentes, incluindo:

metas do mês;
datas importantes;
tarefas planejadas;
distribuição dessas tarefas pelas semanas.

Ao trocar o mês selecionado, toda a aplicação deve passar a representar o novo mês.

Isso inclui:

calendário;
metas;
datas importantes;
tarefas;
quadro semanal.

A aplicação também deverá permitir navegar entre as semanas do mês.

2. Metas do mês

As metas do mês são objetivos simples inseridos pelo usuário através de texto.

Exemplo:

Finalizar módulo de React
Estudar banco de dados
Terminar projeto da faculdade

Elas são criadas na página de planejamento.

O box de metas deve possuir tamanho controlado.

Quando houver mais conteúdo do que cabe no box, deve existir rolagem interna em vez de crescimento indefinido do componente.

3. Datas importantes

Datas importantes são adicionadas através do calendário.

Cada data pode possuir uma prioridade.

A prioridade será representada visualmente através das cores/indicadores já utilizados pela interface.

As datas pertencem ao mês selecionado.

Assim como outros boxes, o container de datas importantes deve possuir tamanho controlado e permitir scroll interno quando necessário.

4. Calendário

O calendário representa o mês atualmente selecionado.

Dependendo do mês, ele poderá precisar de 4, 5 ou 6 linhas de semanas.

O calendário NÃO deve possuir rolagem interna.

Seu conteúdo deve se ajustar ao espaço disponível.

O componente pode se redimensionar conforme necessário, desde que continue integrado ao layout.

5. Tarefas mensais

As tarefas são criadas durante o planejamento mensal.

Uma tarefa deve possuir, inicialmente:

nome;
descrição;
data final/data de entrega;
estado;
prioridade;
semana.

As tarefas criadas no planejamento serão posteriormente exibidas no quadro semanal.

Regra de semanas

As semanas utilizadas pelo Study Board seguem semanas reais de calendário.

Cada semana:

começa no domingo;
termina no sábado;
possui sempre 7 dias;
pode atravessar a fronteira entre dois meses.

Para determinar a qual planejamento mensal uma semana pertence, deve ser considerado o mês que contém a maioria dos dias daquela semana.

Exemplo — agosto de 2026:

26/07–01/08 → pertence a julho
02/08–08/08 → Semana 1 de agosto
09/08–15/08 → Semana 2 de agosto
16/08–22/08 → Semana 3 de agosto
23/08–29/08 → Semana 4 de agosto
30/08–05/09 → pertence a setembro

Portanto, setembro de 2026 possui:

Semana 1: 30/08–05/09
Semana 2: 06/09–12/09
Semana 3: 13/09–19/09
Semana 4: 20/09–26/09
Semana 5: 27/09–03/10

Na interface de seleção de semana, mostrar sempre o intervalo real de datas, e não apenas "Semana 1", "Semana 2" etc.

Exemplo:

Semana 1 · 30 ago – 05 set

A mesma regra deve ser usada no planejamento, navegação semanal, filtros de tarefas e Dashboard.

O calendário mensal visual continua mostrando normalmente os dias pertencentes aos meses anterior e seguinte quando necessário.

6. Dashboard / quadro semanal

O Dashboard é a principal área de execução.

Ele funciona como um quadro Kanban referente à semana selecionada.

Existem três estados principais:

Pendente
Executando
Completo

As tarefas planejadas para aquela semana devem aparecer nesse quadro.

Futuramente, o usuário deverá conseguir clicar e segurar um card e arrastá-lo entre as colunas.

A movimentação precisa possuir feedback visual/animações.

Os boxes das colunas devem manter dimensões controladas.

Se existirem muitos cards, o conteúdo da coluna deve ter scroll interno.

7. Checklist diário

O checklist diário representa pequenas ações que precisam ser executadas naquele dia.

Ele funciona como uma lista simples e rápida.

Cada item precisa estar associado a uma data.

Quando um novo dia começa, um novo checklist diário deve ser apresentado.

Entretanto, os dados dos dias anteriores NÃO devem ser apagados.

Exemplo conceitual:

2026-08-16

Estudar React
Resolver exercícios
Revisar banco

2026-08-17

Terminar componente
Ler documentação

O histórico deve permanecer armazenado para possível utilização futura.

O box do checklist deve possuir tamanho controlado e scroll interno quando necessário.

8. Pomodoro e cronômetro

Existe atualmente apenas um ícone de relógio na navegação.

A funcionalidade ainda não está implementada.

Ao clicar nesse ícone futuramente deverá abrir um modal de foco.

Existirão dois modos.

Pomodoro

Contagem regressiva baseada em um período configurável.

Cronômetro

Contagem crescente para medir livremente uma sessão de estudo.

Cada sessão de estudo deverá armazenar pelo menos:

data/hora de início;
data/hora de término;
duração;
modo utilizado.

Essas sessões serão a fonte de dados para os relatórios.

Uma possível associação entre sessões e tarefas poderá ser avaliada futuramente.

9. Relatórios

A interface de relatório atualmente é essencialmente visual e ainda não possui lógica funcional.

Os relatórios deverão utilizar os dados das sessões de estudo.

Foco mensal

Mostrar:

total estudado no mês;
comparação com o mês anterior.
Foco semanal

Mostrar:

total estudado na semana;
comparação com a semana anterior.
Foco diário

Mostrar:

tempo estudado no dia;
percentual da meta diária atingida.
Meta de foco

Mostrar quantos dias daquele mês atingiram a meta diária configurada.

Maior streak

Maior quantidade de dias consecutivos em que a meta diária foi atingida.

Melhor dia

Dia daquele mês com maior quantidade de tempo estudado.

Outras métricas poderão ser adicionadas posteriormente, mas não fazem parte do escopo inicial.

10. Perfil e configurações

A página de perfil/configurações ainda não está desenvolvida.

Ela deverá permitir configurações simples da aplicação.

Inicialmente:

informações básicas do usuário;
alteração de senha;
logout;
tema claro/escuro;
meta diária de foco;
preferências relacionadas ao Pomodoro, quando necessário.

A meta diária configurada aqui será utilizada pelos relatórios.

11. Persistência e banco de dados

A aplicação precisará persistir:

usuários;
preferências do usuário;
metas mensais;
datas importantes;
tarefas;
estado das tarefas;
relação das tarefas com semanas;
checklist diário;
sessões de estudo.

Mês, semana e dia são conceitos importantes para a aplicação.

Sempre que possível, informações temporais devem ser baseadas em datas reais para evitar duplicação e inconsistência.

A modelagem definitiva do banco ainda deverá ser definida antes da implementação da persistência.

12. Estado atual do projeto

Tecnologias principais:

React
Next.js

Grande parte da interface já possui estrutura visual, porém ainda não possui comportamento funcional.

Confirmadamente funcionando neste momento:

botão/modal de nova tarefa;
botão/modal de adicionar data importante.

Ainda não considerar como implementado:

persistência das tarefas;
planejamento mensal funcional;
troca de mês com dados independentes;
navegação entre semanas;
Kanban funcional;
drag-and-drop;
checklist diário persistente;
Pomodoro;
cronômetro;
armazenamento das sessões;
relatórios funcionais;
perfil;
configurações.

A interface existente deve ser analisada e reaproveitada sempre que possível.
