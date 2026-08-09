# ADR 0006 — Detecção e resolução de conflitos

**Status:** aceito em 2026-08-09.

Cada registro remoto possui `updated_at` confiável do servidor. Alterações em campos distintos podem ser combinadas; conflito no mesmo campo usa a revisão mais recente confirmada pelo servidor; exclusão remota prevalece sobre edição local ainda não sincronizada. Conflitos sem resolução determinística serão apresentados ao usuário e nunca descartarão conteúdo local silenciosamente.
