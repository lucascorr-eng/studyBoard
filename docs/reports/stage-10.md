# Etapa 10 — evidências de preparação de release

**Status:** em execução — Gate 10 ainda não aprovado.

## Validações concluídas localmente

- Build de produção isolada (Next 16) concluída.
- Vitest: 37 arquivos e 138 testes aprovados.
- pgTAP local e remoto: 63 testes aprovados em quatro suítes, incluindo RLS, importação e sincronização idempotente.
- Playwright contra build de produção local: 12 testes aprovados em Chromium desktop e em viewport Pixel 5; 2 smokes remotos ficam corretamente ignorados sem credenciais descartáveis do ambiente remoto.
- O E2E autenticado local cobre cadastro, confirmação de e-mail por Mailpit, login, meta mensal, checklist, temporizador, preferências e relatório.
- Axe não encontrou violações críticas ou graves nas quatro rotas públicas, desktop e mobile. A recuperação de 404 recebeu teste de foco por teclado.
- Baseline Lighthouse local em `/entrar`: Performance 91, Acessibilidade 95, Boas práticas 96, SEO 100; FCP 761 ms, LCP 3450 ms, TBT 48 ms e CLS 0. A execução foi concluída e gravou o relatório; no Windows o Lighthouse retornou erro apenas ao apagar o diretório temporário do Chrome após a coleta.

## Correções de release aplicadas

- Fronteiras globais de erro, recuperação e 404 sem shell autenticado indevido.
- Cabeçalhos de segurança e CSP com origens estritamente configuradas.
- Telemetria Sentry opcional, sanitizada e sem PII/conteúdo de domínio.
- Layouts de Dashboard e Planejamento ajustados para mobile; Kanban passa a rolar horizontalmente em área restrita e o calendário deixa de impor largura fixa.
- A confirmação de salvamento de Preferências não é mais apagada pela atualização do snapshot remoto.
- Playwright e CI passam a validar build de produção, em vez de depender do servidor de desenvolvimento.

## Itens externos ainda bloqueantes

1. Configurar e executar `Quality`, preview e `Production release` no GitHub/Vercel, com segredo e ambiente de produção reais.
2. Configurar DSN, release e alerta crítico do Sentry; validar uma captura sanitizada em produção.
3. Provisionar bucket/KMS e credenciais do workflow de backup; executar e registrar restore funcional isolado com pgTAP e RLS. A limitação de restauração integral de Supabase Auth permanece documentada e aceita para a primeira versão.
4. Executar smoke autenticado contra produção com credenciais E2E descartáveis e validar Google OAuth em ambiente configurado ou mock controlado.
5. Reconfirmar Security Advisor no projeto remoto após a configuração de produção. A limitação de proteção contra senhas vazadas do plano Free continua conhecida.

Nenhuma dessas pendências autoriza iniciar a Etapa 11 nem declarar a primeira versão homologada.
