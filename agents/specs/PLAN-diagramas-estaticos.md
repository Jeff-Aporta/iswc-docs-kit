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
| 1 | `dia-01-visor` | iswc-data-kit | `view.html` existente + parámetro `src` (fetch del JSON): monta cualquier diagrama desde `?kind&src`; e2e por cada tipo; `.md` y demo | hecho (779b41f0): `?kind&src` en `view/demo/estudio/view.html` (lista blanca de tipos y orígenes, acepta objeto o lista como org-chart), publicado en `dist/cdn/view/demo/estudio/`; unitaria `diagram-src.test.ts` y e2e `visor-src.test.ts` (17 tipos); gate `test:all` en verde en el VPS (build, check, pin, test:health, test:e2e) |
| 2 | `dia-02-figura` | iswc-docs-kit | Render de ` ```iswc-figura ` en `docs-book`/md-render: `<img>` SVG perezoso + barra SVG/PNG/Interactivo (pestaña nueva, `rel=noopener`); accesible; `.md` y demo | hecho (567ff758): `figura.ts` + cableado en `docs-book.ts`; unitaria `domain/figura.test.ts` y e2e `e2e/figura.test.ts`; gate `test:all` en verde en el VPS |
| 3 | `dia-03-prerender` | iswc-docs-kit | Script transversal `prerender-diagramas` (Playwright): recorre los `.md` de una carpeta, extrae cada bloque de diagrama a `<id>.json`, lo renderiza con el componente real a `<id>.svg` y `<id>.png`, y reescribe el bloque como `iswc-figura`. Idempotente (id estable por hash del JSON + slug del título), solo regenera lo que cambió. Runbook con rutas PC/VPS | hecho (f6192359): `agents/scripts/prerender-diagramas.ts`, runbook `agents/runbooks/prerender-diagramas.md`, e2e `prerender-diagramas.test.ts`; gate `test:all` en verde en el VPS (la regla ya está en la skill de la fuente is-webcomponents, f91c62e861) |
| 4 | `dia-04-der` | DER | Correr el prerender sobre `docs/`, conectarlo a `deno task docs:plugins`, pines de data-kit y docs-kit al día; medir tiempo de carga antes/después (Playwright) | hecho (DER b73ba323, docs-kit 97e1300d): 385 diagramas de `docs/050-Plugins` convertidos (json+svg+png, idempotente: 2.ª pasada `convertidos=0 intactos=385`), `docs:plugins` llama a `prerenderDiagramas()` fijado al SHA 97e1300d de este repo; pin docs-kit 97e1300d; el plugin data-kit se quitó de `docs/index.html` (ya no hay `iswd-*` vivos y su base de iconos provocaba 404; el botón Interactivo usa el visor publicado en GitHub Pages). Medición en el PC, Edge, mediana de 3 (antes → después): texto visible com-notificaciones 3199→2149 ms, ops-tks 3545→2648, sis-errores 3409→2422; todos los diagramas pintados (peor caso: se fuerza la carga de las figuras perezosas) 5066→8054, 4632→4999, 4581→5870, es decir NO mejora (ver dia-06-reparar-carga-total). Consola sin 404. `test:all` de DER en verde (739 + 14 pruebas; además se quitó el `export` muerto de 2 funciones de dat-plugins que dejaba rojo `exports-muertos` en main) |
| 5 | `dia-05-auditoria` | (solo lectura) | Auditoría: 0 bloques vivos en DER, cada figura con sus 3 archivos y 3 botones funcionando, visor por URL con cada tipo, mejora de carga medida; `agents/specs/AUDITORIA-diagramas-estaticos.md` | hecho: [AUDITORIA-diagramas-estaticos.md](AUDITORIA-diagramas-estaticos.md); 5 ✅ y 1 ❌ (la mejora de carga total), que queda como dia-06 |
| 6 | `dia-06-reparar-carga-total` | iswc-docs-kit / DER | Con el peor caso (todas las figuras cargadas) la hoja tarda más que con los diagramas vivos: averiguar por qué (decodificar 40 SVG de ~25 KB con estilos incrustados y `@import` de fuentes, o el orden de carga) y arreglarlo (SVG optimizado por `prerender-diagramas`, o `fetchpriority`/`decoding` en `iswc-figura`); repetir la medición con `agents/scripts/docs/medir-carga.ts` de DER | pendiente (avance: medido que los 42 SVG de com-notificaciones pesan ~1 MB y cada uno lleva un `<style>` con `@import` de Google Fonts, que como `<img>` no se carga; sin diagnosticar más. Siguiente paso: perfilar la decodificación con DevTools y probar el SVG optimizado, sin `@import` ni estilos repetidos, desde `prerender-diagramas`) |
| 7 | `dia-06-reparar-iconos-404` | is-webcomponents | `icon-loader` prueba las bases de iconos de todos los plugins cargados y cada prueba fallida deja un 404 en consola (pasaba con data-kit y ui-kit); que la base de cada icono se resuelva sin sondear (índice por plugin) | pendiente (avance: diagnóstico hecho, sin código. `icon-loader.cargar()` recorre `iswcIconBases` (las publica `loader-plugin.publicarBaseDeIconos` en el orden en que cada plugin termina de cargar) y cada base sin el icono deja un 404. Una resolución sin sondeo exige un índice `icons.json` por plugin generado en su build (data-kit, docs-kit, ui-kit) y que `publicarBaseDeIconos` lo lea; mientras tanto, DER evita el 404 no cargando plugins que no usa) |

Regla para la skill `iswc-diagramas-enriquecidos` (la actualiza dia-03): en documentación, diagramas = SVG estático +
botones; el web component solo en el visor por URL o en demos.
