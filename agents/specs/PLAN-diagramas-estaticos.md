# Plan: diagramas estáticos en los `.md`, interactivos bajo demanda

Pedido del autor (22-dic-2026): los diagramas como web components (`iswc-flowchart`, `iswc-sequence`, `iswc-er`,
`iswc-component-diagram`, `iswc-class`…) ralentizan mucho el visor (DER tiene ~380 bloques). **Criterio nuevo y
general para toda la documentación ISWC:** en los `.md` los diagramas van como **SVG estático**; cada uno tiene una
barra con tres botones que abren en una pestaña nueva **el SVG**, **el PNG** o **el componente interactivo**. El
interactivo se genera por URL: una página visor recibe la URL del JSON del diagrama, lo parsea y monta el web component.

## Contrato

1. **Por cada diagrama** existen tres archivos hermanos en la carpeta de adjuntos: `<id>.json` (la fuente, la misma que
   hoy va en el bloque), `<id>.svg` y `<id>.png`. El JSON es la fuente de verdad; SVG y PNG se regeneran de él.
2. **En el `.md`** el diagrama se escribe como un bloque ` ```iswc-figura ` con `{ "tipo": "iswc-er", "src":
   "<ruta>/<id>.json", "alt": "…" }` (o la forma mínima que decida dia-02). El render muestra el `<img>` del SVG
   (`loading="lazy"`, `decoding="async"`, ancho y alto fijos para no mover el layout) y la barra de botones.
3. **Visor interactivo** = la página que YA existe en iswc-data-kit, `iswd-diagram-view-app`
   (`demos/diagramas/app/view.html?kind=<kind>&json=<base64url>`), ampliada con `src=<url del json>`: reusa el atributo
   `src` de `DiagramElementBase` (ya hace `fetch` del JSON). Se publica en `dist/cdn/` para abrirla por CDN; valida `tipo` contra una lista blanca de tags iswd y `src` (misma procedencia o CDN del ecosistema), baja el
   JSON, lo valida con el esquema del componente y lo monta a pantalla completa; error legible si falla. HTML mínimo,
   sin comentarios, la lógica en un módulo del kit.
4. **Sin regresión de autoría**: los bloques ` ```iswc-flowchart ` (y demás) siguen siendo válidos como entrada del
   generador; el script de prerender los convierte. Un bloque vivo sin convertir sigue renderizando (compatibilidad),
   pero el gate de docs avisa.

## Fases

| Fase | Encargo | Repo | Qué | Estado |
| --- | --- | --- | --- | --- |
| 1 | `dia-01-visor` | iswc-data-kit | `view.html` existente + parámetro `src` (fetch del JSON): monta cualquier diagrama desde `?kind&src`; e2e por cada tipo; `.md` y demo | NO cerrada. Avance real (22-dic): rama `dsh/dia-01-visor` en iswc-data-kit (4f3c24ed): `diagram-src.ts` (lista blanca de tipos y orígenes, fetch del JSON, errores), cableado en `diagram-studio.ts`, publicación de `view.html` en `dist/cdn/view/demo/estudio/`, `.md`, demo y pruebas (unitaria `diagram-src.test.ts` y e2e `visor-src.test.ts`). Falta: la página real es `view/demo/estudio/view.html` (el brief decía `demos/diagramas/app`); e2e sin verificar (Edge se cae con la carga del VPS, load ~70 en 4 CPU), sin correr el gate completo ni integrar a main; el dist regenerado no está commiteado |
| 2 | `dia-02-figura` | iswc-docs-kit | Render de ` ```iswc-figura ` en `docs-book`/md-render: `<img>` SVG perezoso + barra SVG/PNG/Interactivo (pestaña nueva, `rel=noopener`); accesible; `.md` y demo | pendiente |
| 3 | `dia-03-prerender` | iswc-docs-kit | Script transversal `prerender-diagramas` (Playwright): recorre los `.md` de una carpeta, extrae cada bloque de diagrama a `<id>.json`, lo renderiza con el componente real a `<id>.svg` y `<id>.png`, y reescribe el bloque como `iswc-figura`. Idempotente (id estable por hash del JSON + slug del título), solo regenera lo que cambió. Runbook con rutas PC/VPS | pendiente |
| 4 | `dia-04-der` | DER | Correr el prerender sobre `docs/`, conectarlo a `deno task docs:plugins`, pines de data-kit y docs-kit al día; medir tiempo de carga antes/después (Playwright) | pendiente |
| 5 | `dia-05-auditoria` | (solo lectura) | Auditoría: 0 bloques vivos en DER, cada figura con sus 3 archivos y 3 botones funcionando, visor por URL con cada tipo, mejora de carga medida; `agents/specs/AUDITORIA-diagramas-estaticos.md` | pendiente |

Regla para la skill `iswc-diagramas-enriquecidos` (la actualiza dia-03): en documentación, diagramas = SVG estático +
botones; el web component solo en el visor por URL o en demos.
