# iswc-docs-kit

> Visor de APIs de InSoft en web components (`docs-*` + kit `is-*`). Sin React, sin MUI, sin Babel.
> Repo `Jeff-Aporta/iswc-docs-kit` (antes `Jeff-Aporta/iswc-docs`).

## Qué es y para qué sirve

Este repo es el **visor de APIs de InSoft** como aplicación ISWC: carga un documento OpenAPI
(o un `minidoc` propio), lo valida con Zod y lo pinta con los web components del kit `is-webcomponents`.

- **El visor**: `src/js/` (dominio, sin DOM) + `src/js/components/` (pintado) + `src/js/components/docs/`
  (los componentes `docs-*`) + `src/swagger/` (adaptación del documento OpenAPI al modelo del visor).
- **La demo**: `demo/` (app de ejemplo, playground y minidoc de muestra).
- **El sitio documental**: `docs/` (HTML plano que consume `dist/cdn/`).
- **El CDN**: `dist/cdn/` (build versionado; `LLM-CDN.md` es el contrato público que se sirve ahí).
- **Lo de los agentes**: `agents/scripts/` (build y vendor del kit) y `agents/tests/` (la suite de pruebas).

## Contrato

Las leyes del repo y la historia de errores viven en [`LLM.md`](LLM.md): **léelo antes de tocar código**.
Lo que rompa el contrato se revierte. Los `LLM.md` por capa (`src/`, `src/js/`, `src/js/components/`,
`docs/`) son el índice de esa capa; [`LLM-CDN.md`](LLM-CDN.md) es el resumen que viaja al CDN.

## Estructura

| Ruta | Qué hay |
| --- | --- |
| `src/` | Código del visor (dominio, componentes, swagger) |
| `demo/` | App de demostración y playground |
| `docs/` | Sitio documental (HTML plano) |
| `view/` | Vistas del visor |
| `dist/cdn/` | Build versionado que se sirve por CDN (su `LLM.md` es la copia pública de `LLM-CDN.md`) |
| `agents/scripts/` | Scripts de los agentes (build, vendor del kit) |
| `agents/tests/` | Suite de pruebas del repo |

## Cómo se ejecuta y se prueba

```bash
deno task build        # build del visor a dist/cdn
deno task check        # deno check + tsc --noEmit (src y tests)
deno task test         # build + deno test (sin e2e)
deno task test:all     # gate completo: pines + test + e2e
```

**Gate del repo**: `deno task test:all` (pesado: se lanza con `turno-pesado`).
Como gate mínimo de documentación, el índice maestro también se verifica con
`migrar-agents.mjs <repo> --verificar-indice` (cero `.md` huérfanos).

## Excepciones

Ninguna. Lo de los agentes vive bajo `agents/`; el código del producto, en `src/`, `demo/`, `docs/`, `view/` y `dist/`.

## Índice maestro

<!-- INICIO ÍNDICE GENERADO POR migrar-agents.mjs -->
## Subproyectos

- [LLM](docs/LLM.md) — Contexto del sitio documental en docs/: qué páginas hay y cómo se relacionan con el visor y con el CDN.
- [video](docs/video.md) — Dónde vive el vídeo de presentación del visor y cómo se embebe en el hero y en la portada.
- [LLM](src/LLM.md) — Índice de las fuentes del visor: qué hay en src/ y qué reglas rigen cada capa.
- [LLM](src/js/LLM.md) — Contexto del dominio del visor: qué se prueba sin navegador y qué decide el qué se ve.
- [LLM](src/js/components/LLM.md) — Contexto de la capa de pintado: cómo se pinta lo que produce el dominio.
- [LLM](src/js/components/docs/LLM.md) — Catálogo de los componentes docs-*: qué concepto del documento traduce cada uno.
- [docs-layout](src/js/components/docs/docs-layout.md) — tag: docs-layout
- [docs-nav](src/js/components/docs/docs-nav.md) — tag: docs-nav
- [docs-viewer](src/js/components/docs/docs-viewer.md) — tag: docs-viewer

## Documentación

- [LLM-CDN](LLM-CDN.md) — Visor de APIs InSoft en web components (`docs-*` + kit `is-*`). Sin React, sin MUI, sin Babel.
- [LLM](LLM.md) — Contrato del repo: las leyes y la historia de errores que hay que leer antes de tocar código.
- [PLAN-refactor](PLAN-refactor.md) — Auditoría, destilado y plan del refactor de isc-swagger a iswc-docs.
- [README](README.md) — Qué es el visor de APIs de InSoft en web components, cómo se instala, cómo se usa y cómo se prueba.

<!-- FIN ÍNDICE GENERADO POR migrar-agents.mjs -->
