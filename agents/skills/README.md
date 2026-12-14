---
title: Skills de iswc-docs-kit
description: Índice de las skills del repo: qué hay en cada una y cuándo se lee.
---

# Skills de iswc-docs-kit

Las skills de este repo: lo que un agente tiene que leer **antes** de tocar una capa.

| Skill | Para qué |
| --- | --- |
| [`llm-docs/SKILL.md`](llm-docs/SKILL.md) | El contrato del visor: las leyes, la historia de errores y el índice de cada capa. **Se lee siempre.** |
| [`llm-docs/README.md`](llm-docs/README.md) | El contrato **público** (CDN): cómo consume el visor un host. El build lo copia a `dist/cdn/LLM.md`. |

## Referencias de `llm-docs`

| Documento | Cuándo |
| --- | --- |
| [`references/src.md`](llm-docs/references/src.md) | Índice de `src/`, regla de reuso del kit y deuda conocida |
| [`references/js.md`](llm-docs/references/js.md) | Vas a tocar dominio, parsers, URL o auth |
| [`references/components.md`](llm-docs/references/components.md) | Vas a tocar pintado, CSS o repintado |
| [`references/components-docs.md`](llm-docs/references/components-docs.md) | Necesitas props/eventos de un `docs-*` |
| [`references/docs-site.md`](llm-docs/references/docs-site.md) | Vas a tocar el sitio documental (`docs/`) |
