# iswc-docs-kit

> Visor de APIs de InSoft en web components (`docs-*` + kit `is-*`). Sin React, sin MUI, sin Babel.
> Repo `Jeff-Aporta/iswc-docs-kit` (antes `Jeff-Aporta/iswc-docs`).

<!-- catalogo-ecosistema:inicio -->
## Catálogo del ecosistema: reutilizar por plugin, nunca redefinir

Antes de crear **cualquier** componente, búscalo en el catálogo de TODO el ecosistema:
[references/ecosistema.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/references/ecosistema.md). Trae el núcleo `iswc-*`, los plugins del kit (ui-kit, data-kit con los
diagramas `iswd-*`, docs-kit) y los componentes de cada app que publica `dist/cdn/plugin.json` (`av-*`, `crm-*`,
`m2-*`, `coco-*`, `cola-*`…). De cada tag da el repo, el prefijo, el SHA fijado, un resumen, la ficha `.md` y el bloque de carga.

1. **Si ya existe, se reutiliza por el sistema de plugins, con su SHA fijado**: el bloque
   `<script type="application/json" data-iswc-plugin>{usuario, repo, sha, tipo}</script>` o `iswcLoader.cargarPlugin(...)`.
   Nunca se copia su código ni se crea un equivalente con otro prefijo (no se crea un `ame-link`, porque ya existe `av-link`).
2. **Si no cubre el caso nuevo, se adapta en SU repo**: se vuelve genérico y transversal, se publica y las demás apps lo
   consumen por plugin.
3. **Crear, cambiar o borrar un componente obliga a actualizar el catálogo.** Lo hace solo el push: `avisar-vps.yml` →
   `dsh-gh-pull` en el VPS → `agents/scripts/vigilante-plugins.ts` del kit sube el pin al HEAD, actualiza el registro
   (`agents/scripts/plugins.json`) y regenera el catálogo. Una app nueva con `plugin.json` entra sola en su primer push.
   A mano, en el kit: `deno task pin-update` y luego `deno task catalogo:ecosistema` (`deno task sync:pins` también lo regenera).
4. El guardián `agents/tests/gobernanza/catalogo-ecosistema.test.ts` del kit falla si un tag publicado falta en el catálogo
   o si este trae un SHA viejo. Esta app publica su `plugin.json`: sus tags tienen que estar en el catálogo.
<!-- catalogo-ecosistema:fin -->

## Qué es y para qué sirve

Este repo es el **visor de APIs de InSoft** como aplicación ISWC: carga un documento OpenAPI
(o un `minidoc` propio), lo valida con Zod y lo pinta con los web components del kit `is-webcomponents`.

- **El visor**: `src/js/` (dominio, sin DOM) + `src/js/components/` (pintado) + `src/js/components/docs/`
  (los componentes `docs-*`).
- **Las vistas**: `view/<vista>/index.html` (el visor `app` y el `minidoc`), más `view/demo/`
  (el playground: galería, catálogo y motor).
- **El sitio documental**: `docs/` (HTML plano que consume `dist/cdn/`).
- **El CDN**: `dist/cdn/` (build versionado; su `LLM.md` es la copia pública del contrato CDN).
- **Lo de los agentes**: `agents/scripts/` (build y vendor del kit), `agents/tests/` (la suite de
  pruebas), `agents/skills/` (el contrato `llm-docs`) y `agents/specs/` (los planes).

## Contrato

Las leyes del repo y la historia de errores viven en la skill
[`agents/skills/llm-docs/SKILL.md`](agents/skills/llm-docs/SKILL.md): **léelo antes de tocar código**.
Lo que rompa el contrato se revierte. Los documentos por capa (`references/`) son el índice de esa
capa; [`agents/skills/llm-docs/README.md`](agents/skills/llm-docs/README.md) es el resumen que viaja al CDN.
- **HTML sin comentarios y con JS/CSS inline mínimo** (regla del autor, 22-dic-2026): ningún HTML fuente lleva `<!-- -->`, ni `/* */` en su `<style>`, ni comentarios en su `<script>`; la documentación va en .md o en comentarios del .ts/.scss. Las anclas del build son elementos (`<template data-iswc="…">`), no comentarios; única excepción: `<!-- iswc:precarga:inicio|fin -->`, que lee el construirApp del pin del kit hasta repinear a un kit con `<template data-iswc>`. La lógica o el estilo de peso (más de ~15 líneas) vive en un componente del kit o en su hoja y el HTML queda declarativo. Lo vigila `html-sin-comentarios.test.ts`.

## Estructura

| Ruta | Qué hay |
| --- | --- |
| `src/` | Código del visor (dominio, componentes) |
| `view/` | Vistas (páginas HTML) y el playground en `view/demo/` |
| `docs/` | Sitio documental (HTML plano) |
| `dist/cdn/` | Build versionado que se sirve por CDN (su `LLM.md` es la copia pública) |
| `agents/scripts/` | Scripts de los agentes (build, vendor del kit) |
| `agents/herramientas/` | Detector y codemods de las reglas de formato del autor (`deno task format`) |
| `agents/tests/` | Suite de pruebas del repo |
| `agents/skills/` | Skills del repo (la `llm-docs`) |
| `agents/specs/` | Planes y specs del repo |

## Cómo se ejecuta y se prueba

```bash
deno task build        # build del visor a dist/cdn
deno task check        # deno check + tsc --noEmit (src y tests)
deno task test         # gate: build + test:health (sin e2e)
deno task test:health  # agents/tests sin e2e, cooldown por archivo
deno task test:e2e     # agents/tests/e2e, cooldown por archivo
deno task test:all     # gate completo: formato + pines + build + check + test:health + e2e
deno task format      # las tres reglas de formato del autor (falla solo si alguien las rompe)
```

**Gate del repo**: `deno task test:all` (pesado: se lanza con `turno-pesado`). Los pasos viven en
`agents/scripts/gate/` y pasan por el cooldown x1440 del repo (un verde reciente no se repite; un rojo
corre siempre). La puerta `cooldown-puerta.mjs` se importa la primera y rechaza con salida 2
`--sin-cooldown`, `TEST_COOLDOWN=0` y `COOLDOWN_SUELTA`: el cooldown no se salta jamás.
`--solo=<paso>` corre un subconjunto con la misma puerta; `--halt` corta en el primer rojo.
Como gate mínimo de documentación, el índice maestro también se verifica con
`migrar-agents.mjs <repo> --verificar-indice` (cero `.md` huérfanos).

## Excepciones

Ninguna. Lo de los agentes vive bajo `agents/`; el código del producto, en `src/`, `view/`, `docs/` y `dist/`.

## Índice maestro

> **Diseño:** todo cambio visual cumple los lineamientos canónicos del kit: [agents/specs/diseno.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/main/agents/specs/diseno.md) (color solo derivado de la paleta, texto por superficie con `bg2font`, Panda, `prefers-reduced-motion`, `ratio` en imágenes, paletas como plugin, 375 px y OG).

<!-- INICIO ÍNDICE GENERADO POR migrar-agents.mjs -->
## Runbooks

- [codificacion-doble](agents/runbooks/codificacion-doble.md) — Qué pasa: un fichero escrito desde el shell en Windows (o con una herramienta que pasa el texto por
- [contraste-visor](agents/runbooks/contraste-visor.md) — Cómo se mide que todo el texto de un visor (docs-book, docs-app, docs-minidoc) contrasta 4.5:1 con el
- [prerender-diagramas](agents/runbooks/prerender-diagramas.md) — Convierte los bloques de diagrama vivos de una carpeta de `.md` en figuras estáticas (`json` + `svg` + `png` y un bloque

## Especificaciones

- [AUDITORIA-diagramas-estaticos](agents/specs/AUDITORIA-diagramas-estaticos.md) — Auditoría de solo lectura del encargo PLAN-diagramas-estaticos (22-dic-2026) sobre DER `main` b73ba323
- [PLAN-diagramas-estaticos](agents/specs/PLAN-diagramas-estaticos.md) — Pedido del autor (22-dic-2026): los diagramas como web components (`iswc-flowchart`, `iswc-sequence`, `iswc-er`,
- [plan](agents/specs/plan.md) — Auditoría, destilado y plan del refactor de isc-swagger a iswc-docs.

## Skills

- [README](agents/skills/README.md) — Índice de las skills del repo: qué hay en cada una y cuándo se lee.
- [README](agents/skills/llm-docs/README.md) — Visor de APIs InSoft en web components (`docs-*` + kit `is-*`). Sin React, sin MUI, sin Babel.
- [SKILL](agents/skills/llm-docs/SKILL.md) — Contrato del repo iswc-docs-kit: las leyes, la historia de errores y el índice de cada capa del visor. Úsala antes de tocar código (src/, view/, docs/, dist/cdn/).
- [components-docs](agents/skills/llm-docs/references/components-docs.md) — Catálogo de los componentes docs-*: qué concepto del documento traduce cada uno.
- [components](agents/skills/llm-docs/references/components.md) — Contexto de la capa de pintado: cómo se pinta lo que produce el dominio.
- [docs-site](agents/skills/llm-docs/references/docs-site.md) — Contexto del sitio documental en docs/: qué páginas hay y cómo se relacionan con el visor y con el CDN.
- [js](agents/skills/llm-docs/references/js.md) — Contexto del dominio del visor: qué se prueba sin navegador y qué decide el qué se ve.
- [src](agents/skills/llm-docs/references/src.md) — Índice de las fuentes del visor: qué hay en src/ y qué reglas rigen cada capa.

## Herramientas y scripts

- [hoja](agents/tests/fixtures/prerender/hoja.md) — Texto previo.

## Subproyectos

- [video](docs/video.md) — Dónde vive el vídeo de presentación del visor y cómo se embebe en el hero y en la portada.
- [docs-book](src/js/components/docs/document/docs-book.md) — tag: docs-book
- [docs-doc-actions](src/js/components/docs/document/docs-doc-actions.md) — tag: docs-doc-actions
- [docs-doc-reload](src/js/components/docs/document/docs-doc-reload.md) — tag: docs-doc-reload
- [docs-doc](src/js/components/docs/document/docs-doc.md) — tag: docs-doc
- [docs-export](src/js/components/docs/document/docs-export.md) — tag: docs-export
- [docs-json](src/js/components/docs/document/docs-json.md) — tag: docs-json
- [docs-minidoc-code](src/js/components/docs/minidoc/docs-minidoc-code.md) — tag: docs-minidoc-code
- [docs-minidoc-view](src/js/components/docs/minidoc/docs-minidoc-view.md) — tag: docs-minidoc-view
- [docs-minidoc](src/js/components/docs/minidoc/docs-minidoc.md) — tag: docs-minidoc
- [docs-body](src/js/components/docs/operation/docs-body.md) — tag: docs-body
- [docs-method](src/js/components/docs/operation/docs-method.md) — tag: docs-method
- [docs-operation](src/js/components/docs/operation/docs-operation.md) — tag: docs-operation
- [docs-params](src/js/components/docs/operation/docs-params.md) — tag: docs-params
- [docs-path](src/js/components/docs/operation/docs-path.md) — tag: docs-path
- [docs-responses](src/js/components/docs/operation/docs-responses.md) — tag: docs-responses
- [docs-try](src/js/components/docs/operation/docs-try.md) — tag: docs-try
- [docs-auth](src/js/components/docs/session/docs-auth.md) — tag: docs-auth
- [docs-server](src/js/components/docs/session/docs-server.md) — tag: docs-server
- [docs-app](src/js/components/docs/shell/docs-app.md) — tag: docs-app
- [docs-driver-switch](src/js/components/docs/shell/docs-driver-switch.md) — tag: docs-driver-switch
- [docs-home](src/js/components/docs/shell/docs-home.md) — tag: docs-home
- [docs-info](src/js/components/docs/shell/docs-info.md) — tag: docs-info
- [docs-layout](src/js/components/docs/shell/docs-layout.md) — tag: docs-layout
- [docs-nav](src/js/components/docs/shell/docs-nav.md) — tag: docs-nav
- [docs-tag-group](src/js/components/docs/shell/docs-tag-group.md) — tag: docs-tag-group
- [docs-viewer](src/js/components/docs/shell/docs-viewer.md) — tag: docs-viewer

## Documentación

- [README](README.md) — Qué es el visor de APIs de InSoft en web components, cómo se instala, cómo se usa y cómo se prueba.

<!-- FIN ÍNDICE GENERADO POR migrar-agents.mjs -->
