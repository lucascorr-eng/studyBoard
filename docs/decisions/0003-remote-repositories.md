# ADR 0003 — Repositórios remotos e composição

**Status:** aceito em 2026-08-09.

Implementações Supabase satisfarão os contratos existentes em `src/application/repositories`. A seleção local/remota ocorrerá apenas na composição em `src/services`; componentes e stores não importarão o SDK. Erros remotos serão traduzidos para erros de aplicação e respostas obsoletas continuarão protegidas por identificadores de requisição. O modo remoto será exclusivamente online até o Gate 9.3.
