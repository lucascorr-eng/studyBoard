# ADR 0001 — Autenticação e ciclo de sessão

**Status:** aceito em 2026-08-09.

Usaremos Supabase Auth com email/senha e Google OAuth. A sessão será mantida em cookies pelo SDK oficial para SSR; o Proxy do Next.js 16 poderá renovar cookies, mas autorização e leitura de dados continuarão a validar o usuário junto ao Supabase. Redirects serão restritos às origens configuradas. Mensagens públicas não confirmarão se uma conta existe. Nenhum token, senha ou chave administrativa será persistido pela aplicação.
