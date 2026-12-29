---
name: llm-docs
description: Contrato del repo iswc-docs-kit: las leyes, la historia de errores y el índice de cada capa del visor. Úsala antes de tocar código (src/, view/, docs/, dist/cdn/).
---

# llm-docs — contrato del visor iswc-docs-kit

Contrato del proyecto. **Léelo antes de tocar código.** Lo que rompe esto se revierte.

Esta skill son las leyes y la historia de errores. El detalle por capa vive en
`references/`, y se lee en este orden:

| Página | Cuándo |
| --- | --- |
| [`references/src.md`](references/src.md) | Siempre. Índice, regla de reuso del kit, deuda conocida |
| [`README.md`](README.md) | Contrato **público** (se copia a `dist/cdn/LLM.md` para el CDN) |
| [`references/js.md`](references/js.md) | Vas a tocar dominio, parsers, URL o auth |
| [`references/components.md`](references/components.md) | Vas a tocar pintado, CSS o repintado |
| [`references/components-docs.md`](references/components-docs.md) | Necesitas props/eventos de un `docs-*` |
| [`references/docs-site.md`](references/docs-site.md) | Vas a tocar el sitio documental |

Guardián de que esas páginas no mienten: `agents/tests/components/docs.test.ts`.

## Carta de leyes

| Hacer | No hacer |
|---|---|
| CSS en el `.css` **hermano** del componente + `adoptCss(shadow, import.meta.url)` | CSS en una constante del `.ts` (el error de is-tkts) |
| Reusar `is-*` del kit por CDN | Reinventar botones, diálogos, tablas, toasts o iconos |
| **`<iswc-button>`** en vez de `<button>` | Botones nativos en el shadow (el kit ya da todo: variantes, colores, a11y) |
| **`<iswc-input>`** en vez de `<input>` | Inputs nativos (excepto `type="color"`, `type="file"`, `type="range"` — sin equivalente) |
| **`<iswc-select>` + `<iswc-option>`** en vez de `<select>` + `<option>` | Selects nativos (el kit los estiliza y los integra con el tema) |
| **`<iswc-checkbox>`** en vez de `<input type="checkbox">` | Checkboxes nativos en formularios |
| Dominio sin DOM en `src/js/`, pintado en `src/components/` | Lógica de negocio dentro de un componente |
| `docs-app` es el único dueño del estado; los hijos reciben `props` y emiten eventos | Que un hijo escriba la URL o el estado global |
| `props` por **propiedad** | `props` por atributo (llevan objetos y saltos de línea) |
| Adoptar el CSS **después** de rellenar el shadow | Adoptarlo antes: el vaciado se lleva el `<link>` de respaldo |
| CSS como hoja construida cacheada (`adoptedStyleSheets`) | Un `<link>` por shadow root: no bloquea el pintado → flicker |
| `precargarCss(import.meta.url)` al cargar el módulo | Esperar al primer montaje para pedir la hoja |
| Toda entrada de la spec pasa por `esc()` o por `html\`\`` | `innerHTML` con texto del documento |
| `?conn=<base64url>` anula el `specUrl` del `<script>` | Dejar que el demo local gane al server real |
| Buscar por query **siempre** ignora la pestaña activa | Filtrar por tab cuando hay query (esconde lo que el usuario pidió) |
| `?s=<base64url(JSON)>` lleva tema+paleta+q | Parámetros sueltos para el mismo fin (rompe el estado compartido con `boot.ts`) |
| Click en la marca = reset (`?s=`); la `?conn=` se queda | Reiniciar vía location.reload() (rompe el shell sin redibujar) |
| Botón descargar / reload: `variant="plain"` solo icono + `aria-label` | Texto «Descargar» u otro label en la cabecera |
| Reload documento: `clearJsonCache` + `loadViewerDocument(..., { force: true })` | Esperar 24 h o pedir al usuario vaciar localStorage a mano |
| Selector Documento/Clásico: control compacto (~2 rem de alto) | `iswc-select` a altura de campo de formulario grande |
| Registrar el componente en `all.ts`, `docs/manifest.js` y `view/demo/manifest.json` (con su ficha) | Dejarlo en uno solo (parcial = bug mudo) |
| Tests en `agents/tests/**/*.test.ts` contra `dist/cdn/` | Importarlos desde `src/`: probaría código que nadie sirve |
| `?conn=` → `kind: "config"` InSoft pasa por `parseInsoftConfig` | Asumir OpenAPI: el spec sintetizado no lleva `openapi:` en la salida |
| `auth.loginUrl` por defecto = `DEFAULT_AUTH_LOGIN_URL` (main-orchestrator) | Dejar `auth.enabled: false` cuando el visor trae `viewer.auth.enabled: true` |
| `index.html` decide `data-modo` (hero vs app) **en `<head>`**, antes del primer pintado | Decidir el modo desde un módulo: el visor parpadea como hero antes de cambiar |
| `view/` contiene SOLO vistas (una carpeta = una vista, con su `index.html`) | Definir un componente (`.ts`/`.scss`) o una carpeta `components/` dentro de `view/` |
| El playground vive en `view/demo/` (dentro de `view/`): `index.html` + `manifest.json` + `<vista>/index.html` | Dejar la galería en la raíz (ahí va la portada) o esconder una vista sin página en el playground |
| Título del índice (`.op-nombre`): **1 línea** + `ellipsis` | `-webkit-line-clamp: 2` u otro wrap (rompe el panel estrecho) |
| `DOCS_KIT_TAGS` en `src/js/kit-tags.ts` (CDN); hosts ISS lo importan | Lista de tags `is-*` hardcodeada en el host (PatyIA ya la erradicó) |
| Tras cambiar CSS/JS del visor: `deno task build` + push `main` + avisar al host que bumpee el pin SHA | Solo editar `src/` sin rebuild/push: jsDelivr sigue el commit viejo |
| Cuerpo try-it vacío = `{ }` (`formatBodyExample`) | `JSON.stringify(null)` → literal `"null"` en el editor |
| Picker de adjuntos general, sin `accept=` | Filtrar MIME por endpoint o inventar un input nativo |
| Host RAG = GitHub Pages; host ISS = jsDelivr `@sha40` | Asumir que un push actualiza los dos canales |
| `dist/cdn/LLM.md` + `js/iss-docs-piezas.{js,d.ts,ts}` para agentes y tests Deno | Reescribir el shape de `docs__*.json` en cada host |
| Publicar `dist/cdn/plugin.json` + `dist/cdn/docsLoader.min.mjs` en cada build (el visor es plugin) | Escribir la lista de tags a mano en el manifiesto (se desincroniza) |
| El visor de API vive en este repo (`docs-app`, `docs-minidoc` y su dominio) | Un segundo visor en otro plugin (`iswc-server-api-docs` quedó atrás el 12-dic-2026) |

## Dos drivers, un solo documento

El visor tiene **dos presentaciones intercambiables** del mismo documento. No son modos de un
componente: son dos custom elements, cada uno con su shell, su shadow y su hoja.

| | `<docs-app>` | `<docs-minidoc>` |
|---|---|---|
| Presentación | Lista por tags, la operación se despliega en su sitio | Índice · una operación por página · código fijo a la derecha |
| Para qué | Barrer una API entera, comparar endpoints vecinos | Integrar un endpoint concreto sin perder de vista la petición |
| Inspiración | Swagger UI, corregido | Documentación de plataforma tipo MiniMax |
| Probar | Pestaña dentro de la tarjeta | Botón que abre `docs-try` en un `iswc-dialog` |
| Estado en URL | `?tab`, `?op`, `?opt`, `?server`, `?s` | `?op` |

### Cambiar de driver en caliente

La página no monta un driver a mano: monta **`<docs-viewer>`**, que resuelve cuál toca y saca un
selector fijo abajo a la izquierda. Cambiarlo destruye y recrea el driver; no hay estado que
migrar porque lo compartido (operación abierta, servidor, sesión) ya viaja por la URL y el
almacenamiento, así que la vista nueva aterriza donde estaba la anterior.

La elección vive en `js/core/config/driver.ts`, fuera de los dos drivers —es una preferencia del lector, no
del documento— y se resuelve en este orden:

1. `driver` dentro de `?s=`, para que un enlace llegue con la vista que se quiso enseñar.
2. `localStorage`, para que sobreviva a recargar.
3. `docs-app`.

El valor por defecto **no** se escribe en la URL: la que hay que poder compartir es la que no
lleva el parámetro. Añadir un tercer driver es meterlo en `DRIVERS` y registrar su tag; el
selector y la persistencia salen solos.

Comparten **todo** el dominio (`js/config`, `js/openapi`, `js/nav`, `js/auth`) y no comparten
estado entre sí. Reglas para que sigan sin pisarse:

- Ninguno registra el tag del otro. `all.ts` registra los dos; una página monta el que quiera.
- Lo que sea lógica se añade en `src/js/`, nunca en el shell de uno solo — si no, el otro driver
  se queda sin ello y las dos vistas empiezan a divergir.
- Montar los dos a la vez funciona; solo duplica la carga del documento. `docs-viewer`
  mantiene uno solo vivo: al cambiar, reemplaza el nodo entero.

Guardián: `agents/tests/domain/minidoc.test.ts`.

## Estado persistido y caducidad por build

El visor guarda dos cosas en `localStorage`, y se tratan distinto **a propósito**:

| Qué | Clave | Caduca al cambiar de build |
|---|---|---|
| Ancho de los paneles (geometría) | `is-components` → `iswc-split-panel` → `docs:split:*` | **Sí** |
| Driver elegido | `docs:driver` | No |

Cada build lleva un sello de fecha y hora (`__DOCS_BUILD__`, lo inyecta `agents/scripts/build.ts` y lo
expone `js/core/config/version.ts`). Al cargar `docs-layout` se compara con el sello que escribió la geometría
guardada; si no coinciden, la geometría se descarta.

Existe por un caso real: una versión con un fallo guardó `0px` de ancho de panel, y a partir de
ahí **cada** carga restauraba ese cero, incluso después de corregir el fallo. Un estado
persistido que sobrevive al cambio del componente que lo escribió es una trampa: anula la
corrección y el síntoma parece no arreglarse nunca.

La geometría es barata de rehacer y el reparto por defecto siempre es razonable, así que
descartarla no cuesta nada. El driver **no** caduca: es una elección deliberada del lector y
cambiar de versión no debe cambiarle la vista. Por eso `js/core/config/prefs.ts` enumera las claves de
geometría en vez de vaciar el almacén — también respeta lo que guarden otros componentes del kit.

Al tocar el layout, añadir aquí la clave nueva. Guardián: `agents/tests/domain/minidoc.test.ts`.

## Arquitectura en tres frases

1. `src/js/` es puro: sin DOM, sin red salvo `fetch` explícito. Es lo que se
   prueba sin navegador y lo que decide qué se ve.
2. `src/js/components/docs/` traduce esos datos a `is-*`. Cada componente es un
   `.ts` + un `.css` hermano y nada más.
3. `agents/scripts/build.ts` transpila (no empaqueta) a `dist/cdn/`, un directorio
   **plano** donde todo módulo es hermano de todos. Los imports relativos se
   reescriben; los `.css` se copian al lado de su `.js`.

## Estado: un solo dueño

`docs-app` guarda config, spec, grupos, sesión, servidor, pestaña, operación
abierta y búsqueda. Todo lo demás es controlado.

- Escritura de la URL: **solo** `docs-app`, vía `js/core/config/url-state.ts`.
- `?s=` (tema+paleta+q) lo escribe `js/core/config/search-state.ts`.
- Navegar (sección, operación, sub-pestaña) entra en el historial con `pushState`;
  ajustar la vista (tema, driver, servidor, teclear en la búsqueda) usa `replaceState`.
- Sin `?s=` se abre **siempre** la primera sección y la primera operación: el documento
  no puede elegir otra.
- Un hijo que necesita cambiar algo **emite**: `docs-op-toggle`, `docs-op-tab`,
  `docs-param-change`, `docs-body-change`, `docs-server-change`, `docs-search`,
  `docs-nav-tab`, `docs-session-change`, `docs-need-login`, `docs-reset`.
- `docs-tag-group` reemite sin interpretar: no puede saber qué hay abierto en otro grupo.

## Repintado: cuándo entero y cuándo no

Por defecto, asignar `props` repinta el shadow entero (`createComponent`). Eso
es correcto para lo inmutable. **No** lo es donde el usuario tiene el foco:

- `docs-try` reparte el repintado en tres zonas (URL, aviso, resultado) porque
  escribir en un parámetro le quitaría el foco al campo en cada tecla.
- `docs-nav` ignora un cambio de `query` que venga solo: lo está escribiendo el
  usuario en ese mismo shadow.
- `docs-operation` no rehace la tarjeta al cambiar de pestaña ni de servidor.
- `docs-tag-group` distingue «cambió el grupo» de «cambió qué está abierto».

### Cambio de pestaña sin flicker

Dos causas distintas, las dos resueltas:

**1. Repintado de más.** `docs-app#cambiarNavTab()` no llama a `#render()`: solo
`#sincronizarNav()` (cambia `activeTab` y `tabs` en la barra) y `#pintarLista()`
(repinta solo la lista filtrada). El shell —nav, info, server— queda intacto.

**2. El CSS llegaba tarde.** Un `<link rel="stylesheet">` dentro de un
ShadowRoot **no bloquea el pintado de ese shadow**: el navegador pinta los
hijos sin estilos y los recoloca al resolver la hoja, también desde caché,
porque cargar un `<link>` nunca es síncrono. Cambiar de sección recrea decenas
de shadow roots, así que se veía la vista entera desordenarse un frame.

La hoja se adopta ahora como `CSSStyleSheet` construida y cacheada por href:

- `adoptCss(shadow, import.meta.url)` (`component.ts`) busca la hoja en caché y
  la aplica con `adoptedStyleSheets` — **síncrono**, y sobrevive a
  `replaceChildren()` porque es propiedad del ShadowRoot, no un hijo.
- `precargarCss(import.meta.url)` dispara la descarga al **cargar el módulo**,
  no al montar la primera instancia: así el primer pintado tampoco parpadea.
  `createComponent` lo hace solo; los `#render()` manuales lo llaman aparte.
- El `<link>` sigue como respaldo: solo en la primera aparición de cada href
  (mientras baja el texto) y en navegadores sin hojas construibles.

**El kit `is-*` viene del CDN y enlaza dos `<link>` por shadow root**, sin
caché. `src/js/sheets.ts` —plano, síncrono en `<head>`, antes que el kit—
envuelve `ShadowRoot.prototype.prepend` y cambia esos `<link>` por la hoja
construida a partir de la segunda aparición del href. La primera se deja pasar
tal cual: ningún componente puede quedarse sin estilos por esa capa. Publica el
caché en `globalThis.__docsSheets` y `component.ts` lo reusa — una sola descarga por
hoja para todo el visor.

Guardianes: `agents/tests/sheets.test.ts` (el parche del kit y el caché compartido) y
`agents/tests/components/css-adoption.test.ts` (adopción síncrona, sin `<link>`, sin segunda
descarga, y que repintar no se lleve la hoja).

## Coste diferido

`docs-operation` monta su cuerpo al abrir, no al pintar la lista. Una spec con
doscientos endpoints crearía doscientos `docs-try` con sus campos y su CSS antes
de que nadie mire ninguno. No lo deshagas «para simplificar».

## Kit `is-*` por CDN: qué se carga y por qué tan poco

**Por defecto: `@main`, sin pin.** Las apps no fijan SHA salvo un caso explícito
(reproducibilidad de un host concreto). Sin `L.pin()`, el loader resuelve el tip de `main`.

`L.pin('<sha>')` solo cuando el host lo declara a propósito (p. ej. `isWebComponentsRef` no
vacío en un ISS). No es el camino normal de `index.html` ni de previews/docs.

### Importación mínima con el loader

`all.min.js` del kit arrastra las 12 categorías. Este visor usa un subconjunto de tags,
declarado **una sola vez** en `src/js/kit-tags.ts` (`DOCS_KIT_TAGS`) y publicado en
`dist/cdn/js/kit-tags.js`. Hosts e `index.html` importan esa lista; no la duplican.

```html
<script type="module">
  import { iswcLoader as L } from
    'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@138f216ce3079b78a85dbf301aca584deeebc341/dist/cdn/core/loader.min.mjs';
  import { DOCS_KIT_TAGS } from
    'https://cdn.jsdelivr.net/gh/Jeff-Aporta/iswc-docs-kit@63e6c48454e9cb758167ec887b75c1bdc5a28dfc/dist/cdn/js/kit-tags.js';
  await L.load(...DOCS_KIT_TAGS);
</script>
```

El loader se importa como `loader.min.mjs` (el kit publica esa ruta; `loader.min.js` no existe)
y los pines son **SHA de 40 hex**: `@main` es un puntero mutable y rompe la reproducibilidad.

### Inventario: los tags que usa el visor

Las páginas del repo no repiten el arranque: cargan `dist/cdn/js/page-boot.js` (`src/js/page-boot.ts`), que trae el
cargador del kit al pin, los plugins declarados en la página y `DOCS_KIT_TAGS`. El marcado largo va al lado, en
`<página>.vista.js`; lo propio de la página, en `<página>.js`.

Si un `docs-*` empieza a usar otro tag del kit, añadirlo **en `src/js/kit-tags.ts`** (y
actualizar esta tabla). El host ISS **no** mantiene `isDocsKitTags`: sin el tag el
custom element no hace upgrade y el tag queda en el DOM sin shadow — sin error en consola.
Caso real: sin `iswc-code`, cURL y respuestas salían cajas vacías.

| Categoría | Tags que se usan | Fichero en el CDN |
|---|---|---|
| `actions` | `iswc-button`, `iswc-copy-button`, `iswc-dropdown`, `iswc-dropdown-item` | `actions/<nombre>.min.js` |
| `forms` | `iswc-checkbox`, `iswc-input`, `iswc-option`, `iswc-select`, `iswc-textarea` | `forms/<nombre>.min.js` |
| `feedback` | `iswc-spinner`, `iswc-tag`, `iswc-theme-toggle`, `iswc-palette-selector`, `iswc-toast` | `feedback/<nombre>.min.js` |
| `helpers` | `iswc-format-bytes`, `iswc-format-date`, `iswc-format-number`, `iswc-relative-time` | `helpers/<nombre>.min.js` |
| `layout` | `iswc-callout`, `iswc-details`, `iswc-dialog`, `iswc-divider`, `iswc-drawer`, `iswc-split-panel` | `layout/<nombre>.min.js` |
| `media` | `iswc-icon` | `media/icon.min.js` |
| `code` | `iswc-code` | `code/code.min.js` |
| `helpers` | `iswc-md-render` | `helpers/md-render.min.js` |
| `diagrams` | `iswc-flowchart`, `iswc-sequence-diagram`, `iswc-er-diagram`, `iswc-diagram-lightbox` | `diagrams/<nombre>.min.js` |

Ocho de estos tags **no** son del núcleo del kit: `iswc-callout`, `iswc-dialog`, `iswc-divider`,
`iswc-drawer`, `iswc-split-panel`, `iswc-code`, `iswc-button` e `iswc-input` viven en el plugin
`iswc-ui-kit`. El loader los enruta por el catálogo aglomerado del kit; el plugin de documentación
no declara esa dependencia (su `plugin.json` solo fija el pin del núcleo), así que si el kit no
publica ese catálogo, el tag se queda en el DOM sin shadow y sin error en consola.

Los MD de Notas (`x-iss-doc-md`) pueden embutir `<iswc-flowchart>` e `<iswc-code>` porque
`iswc-md-render` pinta por `innerHTML` y el kit hace upgrade. Al exportar a Postman,
`postman-md.ts` rasteriza diagramas a PNG transparente (`<img src="data:image/png;base64,…">`)
y convierte `<iswc-code>` a fences ```.

El nombre del fichero va **sin** el prefijo `is-`: `iswc-copy-button` vive en
`actions/copy-button.min.js`. El loader hace esa traducción; solo importa al depurar un 404.

Cargar por tag son ~215 KB de JS. Cargar las 6 categorías enteras traería componentes que el
visor no monta (`is-data-grid`, `is-date-picker`, `is-rte`…), así que **no** se usa
`L.load('forms')` aunque sea más corto de escribir.

## El visor como plugin del ecosistema

El visor no es solo una página: es un **plugin** del ecosistema (`iswc-docs-kit`, prefijo `docs-`).
El kit (`iswc-base`) lo enruta desde el catálogo aglomerado (`dist/cdn/catalogo.json` del kit), así
que el manifiesto es parte del contrato público:

| Pieza | Qué es |
|---|---|
| `dist/cdn/plugin.json` | Contrato `iswc-plugin/v1`: app, repo, prefijo, loader, pin del kit, los 26 tags, `deps`, `hashes`, vistas, layouts y rutas. |
| `dist/cdn/docsLoader.min.mjs` | El registrador: lo importa `iswcLoader.loadPlugin` y registra los 26 tags como módulos. |

Los escribe `agents/scripts/plugin.ts` (llamado al final del build) y los vigila
`agents/tests/runtime/plugin.test.ts`.

Tres reglas que no se rompen:

1. **Una sola fuente de los tags**: `src/js/kit-tags.ts` (`DOCS_TAGS`, `VIEW_TAGS`, `RUTAS`). El
   manifiesto los toma de ahí; una lista escrita a mano en el manifiesto se desincroniza en silencio.
2. **Los tags de una vista salen del cierre de imports** de su componente de entrada: si un driver
   importa un `docs-*` nuevo, la vista lo declara sola.
3. **El pin del kit se lee del repo**, no se escribe: lo mantienen los ficheros que lo cargan
   (`deno task pin`). El manifiesto dice el mismo SHA que usan las páginas.

Las vistas son las dos páginas del repo (`view/app/index.html` y `view/minidoc/index.html`); las
rutas públicas son `/docs` y `/docs/minidoc`. Un host que quiera el visor por el gateway pide la
ruta; el resto sigue usando `all.min.js` (el bundle de compatibilidad no se toca).

## El layout documental tiene un dueño

La familia documental del ecosistema es de este plugin: `docs-layout` (el armazón de tres zonas),
`docs-nav` (la barra superior), `docs-viewer` (la envoltura que monta el driver) y `docs-book`
(el visor de hojas markdown). Se publican en el catálogo con el prefijo `docs-`, y aquí está su
ficha: `docs-layout.md`, `docs-nav.md`, `docs-viewer.md` y `docs-book.md`.

Lo que vivía en el plugin de interfaz (`iswc-doc-layout`, `iswc-doc-index` e
`iswc-md-docs-vault`) era una **segunda familia** del layout documental y se eliminó el 12-dic-2026
(grupo 23 del plan del ecosistema, decisión del autor): una pieza, una implementación, un dueño.
El plugin de interfaz conserva lo que es galería (`iswc-doc-demo`, `iswc-preview-component`), no
el visor.

Regla que sale de ahí: si hace falta un layout documental nuevo, se escribe aquí y se publica
como `docs-*`.

## El visor de hojas markdown: `docs-book`

`docs-book` es el visor de un libro de hojas `.md`: el índice de hojas con buscador a la izquierda,
la hoja en el centro (la pinta `iswc-md-render` del núcleo) y el índice de la hoja con scroll spy
a la derecha. El proyecto que lo usa **no lleva lógica de visor**: solo declara la lista de hojas.

```html
<docs-book brand="DER" main="README.md" adjuntos="er:999-Adjuntos">
  <iswc-theme-toggle slot="cabecera" scope="root" dark="true"></iswc-theme-toggle>
  <script type="application/json">
  ["README.md", "010-General/010-Arquitectura.md"]
  </script>
</docs-book>
```

- **Hojas**: un `<script type="application/json">` hijo con las rutas relativas a la carpeta del
  visor, en orden de lectura. El visor pide cada markdown, traduce los wikilinks (`[[hoja]]`), los
  embeds (`![[adjunto]]`) y los enlaces relativos.
- **Estado**: `?s=` en base64url (el mismo saco del ecosistema): `p` es la hoja y `a` el ancla.
  Navegar es `pushState`; el botón atrás del navegador devuelve al visor.
- **Emite**: `docs-book-page` con `{ ruta, titulo }` al abrir una hoja.
- **Etiquetas de la hoja**: los `id` los pone el núcleo al slugificar el encabezado; el índice de
  la derecha y el scroll spy usan esos mismos `id`.

El scroll spy lo lleva el propio `docs-book`: calcula la sección activa sobre el contenedor que
scrollea (el que proyecta el markdown) y marca el enlace con `aria-current="location"`.
`iswc-scrollspy` no sirve para esto porque no cruza shadow roots y los encabezados de la hoja
viven dentro del shadow de `iswc-md-render`.

## El pie de la paleta y el modo (regla del autor, 13-dic-2026)

Toda página del visor (`view/*/index.html` y `view/demo/**/*.html`) lleva al final un `<footer>` con
**los controles del kit**: `<iswc-palette-selector>` e `<iswc-theme-toggle>`. No hay selectores
propios ni botones re-hechos: el selector escribe `data-palette` y el interruptor `data-theme` en
`<html>`, así que el cambio se ve en **toda** la página.

El markup es **el mismo en todas las páginas** (lo vigila `agents/tests/quality/pie-palette.test.ts`,
W-PIE-01: si dos páginas difieren, el test falla). El estilo vive en `src/styles/app.scss`
(`.docs-pie`), con tokens `--iswc-*` y medidas en `em`; el aviso flotante (`iswc-toast`) sube
para no montarse sobre el pie.

Los dos tags se declaran en `DOCS_KIT_TAGS` (`src/js/kit-tags.ts`): sin el tag en la lista el
custom element no hace upgrade y el pie se queda mudo.

## El color es un contrato: paleta y variantes

Regla transversal (no solo del visor): **ningún componente se pinta con colores literales**. Todos
piden tokens `--iswc-*` y la paleta decide el color. La paleta la elige `data-palette` en `<html>`
(las 25 del kit más las que registre un plugin) y `data-theme` el tema claro/oscuro.

- **El `brand` es la familia principal**: `--iswc-brand`, `--iswc-brand-text`, `--iswc-brand-soft`,
  `--iswc-brand-soft-active`, `--iswc-color-brand-*`. `--iswc-accent` es `var(--iswc-color-brand)`.
- **La lista de variantes es estándar en todos los componentes**: `brand` (por defecto), `neutral`,
  `text`, `success`, `warning`, `danger`, `info`, `error` (la del núcleo: `INTENT_VALUES`).

El contrato lo define el NÚCLEO (`src/styles/_mixins.scss` del kit): el mixin `variantes($prefijo)`
publica `--<prefijo>-color`, `--<prefijo>-color-soft` y `--<prefijo>-color-text` con los tokens
canónicos del kit, y las variantes `[color="…"]` sobre el mismo prefijo. Un valor inválido cae en
`brand` sin necesidad de JS (gana el default de `:host`). Este plugin NO lo reescribe: lo consume
vendorizado al pin (`deno task vendor:scss` deja el parcial en
`src/vendor/is-webcomponents/styles/_iswc-mixins.scss`), así que hay una sola fuente. Un `docs-*` que
lo use: `@use "iswc-mixins" as core;` y `@include core.variantes('iswc-docs-book');` dentro de `:host`.

Dos reglas que salen de ahí:

- Si un componente acepta `color`, publica además **sus propios tokens** (`--iswc-<tag>-color*`)
  con el token canónico como fallback, para poder afinarlo sin reescribir el componente.
- `docs-layout` va en otro shadow root y no ve los atributos de quien lo usa: el visor (`docs-book`)
  le pasa la variante a mano (`#sincronizarColor()`).

### Panda: la página se invierte, el papel no

El modificador `data-panda` (junto a `data-theme` en `<html>`) invierte SOLO el fondo de la página y
sus textos. El núcleo lo publica: `--iswc-bg-page`, `--iswc-text-page`, `--iswc-text-page-soft`,
`--iswc-text-page-dim` y `--iswc-bg-page-image` (el degradado del perfil de paleta, si lo hay).
Todo lo demás (`--iswc-bg`, los papeles, los controles, `--iswc-brand-text`) sigue el tema real.

El visor pinta la PÁGINA, no el tema:

| Zona | Fondo | Texto |
|---|---|---|
| `<body>` (el canvas) | `--iswc-bg-page` + `--iswc-bg-page-image` | `--iswc-text-page` |
| `docs-layout` (el armazón) | `--iswc-bg-page` + `--iswc-bg-page-image` | `--iswc-text-page` |
| `.centro` (el contenido) | el del armazón (transparente: no lo tapa) | `--iswc-text-page` |
| `.hueco-inicio` / `.hueco-fin` (las barras) | `--iswc-bg-page` | `--iswc-text-page*` |
| la hoja (`iswc-md-render`) | `--iswc-bg-page` (también sus tablas y diagramas) | `--iswc-text-page*` |
| `docs-nav` (la barra de arriba) | `--iswc-bg-page` | `--iswc-text-page*` |
| `docs-minidoc` (el índice de endpoints) | `--iswc-bg-page` (fila activa: panel de página) | `--iswc-text-page*` |
| `docs-try` (el panel de probar) | `--iswc-bg-page` (la previsualización: panel de página) | `--iswc-text-page*` |
| `hero.scss` (la portada) | `--iswc-bg-page` | `--iswc-text-page` |

Dos avisos, los que se llevó la primera vez:

- El texto del `body` lo pone el núcleo (el mixin `superficie` sobre `--iswc-bg-page`), pero el de
  las superficies del visor hay que pedirlo: con `--iswc-text` a secas el texto se queda con el
  tema real y el contraste se cae en el modo Panda.
- `--iswc-brand-soft` (el chip de la hoja activa) es del tema real: sobre la página invertida es
  del color contrario. El chip se pinta como un tinte de la marca SOBRE la página
  (`color-mix` con el texto de la página).

### El contraste: 4.5:1 con el fondo EFECTIVO

Todo texto visible contrasta 4.5:1 o más con el fondo que tiene DEBAJO (el efectivo: el de la
página o el del papel, según dónde caiga). Dos reglas que salieron al medir:

- **El enlace del markdown no es el color de marca a secas**: es `--iswc-brand-text` (el color de
  marca PARA TEXTO, que el núcleo audita contra el fondo de la página en las 25 paletas). El
  visor lo pasa con `--md-render-link` en la hoja (`.hoja`): el token vive de la superficie, así
  que un enlace dentro de un papel sale del papel y el que está en la página sale de la página.
- **El comentario del código sale de su propia superficie**: el visor le pasa al bloque un
  `theme-config` con el comentario y el meta derivados de `--iswc-code-fg` y `--iswc-code-bg`
  (los tokens del propio `<iswc-code>`). Sin colores fijos y sin CSS por paleta.

Lo vigila `agents/tests/e2e/panda-pagina.test.ts`: en los cuatro casos (claro/oscuro × Panda) y con
tres paletas (delfin, olivino y citrino —la amarilla—), el armazón, el contenido y la barra
lateral se pintan con `--iswc-bg-page`, el índice de la hoja se pinta y TODO el texto visible
(párrafos, títulos, entradas, enlaces, código y sus comentarios) contrasta 4.5:1 o más.

## Catálogo `is-*` (qué usar en cada sitio)

Regla: si el kit tiene el componente, se usa; si no, HTML nativo plano
(`<input type="color">` para picker de color, `<input type="file">` para
adjuntos por form association, `<input type="range">` para sliders).

| Necesidad | Usar | No usar |
|---|---|---|
| Acción (icono, texto, ambos) | `<iswc-button variant="…" pill? with-caret? color="…">` | `<button>` |
| Campo de texto / búsqueda | `<iswc-input type="search\|text\|email\|…">` | `<input>` |
| Menú desplegable | `<iswc-dropdown>` con `<iswc-dropdown-item>` | `<select>` |
| Set finito de opciones | `<iswc-select>` con `<iswc-option>` | `<select><option>` |
| Booleano | `<iswc-checkbox>` | `<input type="checkbox">` |
| Icono | `<iswc-icon icon="mdi:nombre">` (MDI path) | `<svg>` inline, glifos manuales |
| Diálogo modal | `<iswc-dialog label="…">` | `<dialog>` manual |
| Toast | `<iswc-toast placement="…">` (en `document.body`) | UI de notificación propia |
| Tema | `<iswc-theme-toggle>` | lógica de `data-theme` propia |
| Paleta | `<iswc-palette-selector>` | variables CSS propias |
| Menú contextual | `<is-context-menu>` + `<is-context-menu-item>` | listas flotantes caseras |
| Grupo de botones | `<iswc-button-group>` | `<div>` con `iswc-button` flex |
| FAB | `<is-fab>` | botón circular hecho a mano |
| Speed dial | `<is-speed-dial>` | FAB con sub-acciones caseras |
| Botón copiar | `<iswc-copy-button>` | `<iswc-button>` con handler |
| Botón-icono checkbox | `<iswc-check-icon-button>` | `<iswc-button>` con icono toggle |

Propiedades del kit que **no son atributos**: `variant`, `color`, `pill`,
`with-caret`, `loading`, `disabled` (este sí), `invalid`. Pasarlas como
atributos HTML no falla en silencio — `iswc-button variant="ghost"` se pinta con
los defaults sin error y el botón queda sin estilo. Asignar por propiedad:

```ts
btn.variant = 'plain';
btn.color = 'neutral';
btn.pill = true;
```

## Landing vs app: `data-modo`

`index.html` tiene dos modos:

- **hero**: el visitante llega sin `?conn=` / `?spec=` / `?api=`. Se muestra
  el vídeo promocional en `src/css/hero.css`. Sin JS, el hero se queda
  visible por defecto (atributo `hidden` lo oculta solo vía JS).
- **app**: hay config por URL. El `<docs-app>` se monta y el hero desaparece.

La decisión se hace **en `<head>`**, sincrónica, con un IIFE que escribe
`document.documentElement.dataset.modo`. Razones:

1. **Antes del primer pintado**: si la decisión se tomara desde un `<script
   type="module">` (que es diferido por el navegador), el primer frame se
   pintaría con el modo equivocado y luego saltaría al correcto: flash de
   contenido que no debería estar ahí.
2. **Antes de que los custom elements se registren**: si el `<docs-app>` se
   mostrara antes de que se ejecuten los `<script type="module"
   src="./dist/cdn/docs-*.js">`, su shadow no existiría y se vería el tag
   vacío. El script al final del `<body>` quita el `hidden` del bloque
   correspondiente **después** de que los módulos hayan registrado los
   componentes.

Guardián visual: si ves el `<docs-app>` sin estilos durante un frame al cargar
con `?conn=`, el orden de scripts en `index.html` está mal.

## Identidad: el sistema NO se llama OpenAPI

El visor parsea un formato propio de InSoft (`{kind:"config", version, info,
viewer, paths, catalog, docs, tags}`). OpenAPI nunca debe salir a UI:

- `docs-info.ts` no pinta badge «OpenAPI X.Y».
- `docs-export.ts` no ofrece «OpenAPI 3 (JSON)» — es «Documento (JSON)».
- `index.html` no dice «Visor OpenAPI» en título ni descripción.
- Previews de demo no usan la palabra como marca del visor.
- `parseInsoftConfig` no emite `spec.openapi` (sería un campo residual sin
  significado).

Test: `agents/tests/runtime/invariants.test.ts :: "la spec del InSoft no expone openapi"`
y `:: "index.html no menciona OpenAPI"`.

## `?conn=` (autoconexión ISS)

Base64url de `{apiBase, paths, title, icon, fixedServer, ...}`. Decodificado:

```
apiBase:    "https://host/api",            ← obligado
paths: {                                ← overrides opcionales
  config:    "/system/swagger/config.json",
  meta, paths, docsConfig, testing, info
},
title, icon, fixedServer, embed, auto
```

Precedencia: `?conn=` gana sobre `<script id="docs-config">` y `?spec=/?api=`.
**Bug ya visto**: si el `<script>` trae `specUrl` y `?conn=` no lo borra, el
visor cae al demo local y el usuario ve otra API. Fix: en `resolveBootConfig`,
`delete config.specUrl` cuando hay conn.

Al cargar, `loadViewerDocument`:

1. detecta `kind: "config"` → `parseInsoftConfig`
2. transforma `paths[path][method]` con `responses.template` (`ok`, `auth`,
   `authForbidden`, `authNotFound`, `deleteEnvelope`, `raw`)
3. resuelve `catalog.payloads[key]` → ejemplo de respuesta
4. resuelve `catalog.requestBodies[bodyKey]` → ejemplo de body
5. mueve `catalog.docs[doc]` → `x-iss-doc-md`
6. `tag.subgroups` → `tag.x-isa-subgroups`
7. emite spec sin campo `openapi`

## `?s=` (bolsa de estado visual)

Base64url de `{theme, palette, q, ...}`. La escribe `boot.ts` antes del primer
pintado (tema+paleta). El visor suma `q` (query de búsqueda). F5 restaura todo.

- `js/core/config/search-state.ts`: `readSState`, `writeSState(patch, { push })`, `getQuery`, `setQuery`, `clearSState`.
- `setQuery('')` borra la clave; `clearSState()` borra la bolsa entera (reset).
- `boot.js` no se toca: lee `?s=` y deja `q` en paz al cambiar tema/paleta.

## Búsqueda cross-tab

`docs-app#buscar(query)`:
1. persiste con `setQuery(q)` en `?s=`
2. `#pintarLista()` re-filtra
3. `#gruposVisibles`: con query salta `filterGroupsByNavTab` y busca en todos los
   tags; sin query filtra por la pestaña activa

`docs-nav` muestra pestañas cuando no hay query; cuando hay, oculta la fila y
pinta `Resultados para «x»` con botón Limpiar.

## Sesión JWT

`auth.loginUrl` por defecto = `https://main-orchestrator.jeffaporta.workers.dev`.
`iswc-docs` no debe quedarse con `auth.enabled: false` cuando el visor trae
`viewer.auth.enabled: true` — siempre se necesita dónde canjear credenciales.

César (`wrapPassword`) + prefijo/sufijo (`abc123`/`xyz987`): **no es cifrado**,
es el contrato del backend. Documentarlo en UI es parte del contrato.

## Errores aprendidos (no repetir)

1. **CSS embebido en el `.ts`** — heredado de is-tkts, donde estaba justificado
   por el HTML descargable autocontenido. Aquí no aplica. Guardián:
   `agents/tests/components/structure.test.ts`.

2. **Imports con carpetas en `dist/`** — el aplanado cubría `from"…"` pero no
   `import"…"` (import por efecto secundario). Un `import '../../js/x.js'`
   quedaba apuntando a un directorio inexistente: 404 y el módulo entero no se
   ejecuta. Guardián: `components/structure.test.ts`.

3. **Diálogo montado en `document.body` con CSS en el shadow** — el diálogo de
   confirmación de `docs-try` vive en light DOM, así que su CSS está en
   `src/css/app.css` (`.docs-confirmar-*`). Un `.css` de componente nunca alcanza
   a un nodo fuera de su shadow.

4. **`iswc-button type="submit"` no envía el form** — el `<button>` real está en
   Shadow DOM. `docs-auth` escucha `iswc-click` y llama `requestSubmit()`. Error
   conocido del kit; no confiar en el tipo nativo.

5. **Valores de enum inventados en los `is-*`** — `variant="ghost"` cuando el
   componente no lo acepta no da error, no avisa y no se ve: el elemento se
   pinta con los valores por defecto. Verifica el enum en el `.js` del kit o en
   su `.md` antes de usarlo.

6. **Un CE que `createElement` monta sin estar importado** — no hace upgrade: el
   tag queda en el DOM sin shadow y la vista sale vacía, sin error en consola.
   Guardián: `components/structure.test.ts` cruza componentes ↔ `index.html` ↔ `all.ts`.

7. **`prefers-color-scheme`** — no se usa. El tema es explícito (`data-theme`
   en `<html>`, escrito por `boot.js` antes del primer pintado) para que un
   enlace compartido se vea igual en cualquier equipo.

8. **`?conn=` ignorado por `specUrl` del `<script>`** — el visor mostraba el
   demo local en vez del server real. Guardián: `runtime/invariants.test.ts`.

9. **Flicker al cambiar pestaña** — el `<link>` dentro del shadow no bloquea el
   pintado de ese shadow, así que cada uno de los decenas de shadow roots que
   se recrean al cambiar de sección se pintaba un frame sin estilos y la vista
   entera se desordenaba. Conservar el `<link>` a través de `replaceChildren`
   fue el primer intento y **no bastaba**: el problema no era perderlo, era que
   nunca fue síncrono. Fix real: hojas construidas cacheadas por href
   (`adoptedStyleSheets`), más `js/hojas.js` para los shadow roots del kit.
   Guardianes: `sheets.test.ts`, `components/css-adoption.test.ts`, `runtime/invariants.test.ts`.

10. **`auth.enabled: false` cuando `viewer.auth.enabled: true`** — el visor no
    tenía `loginUrl`, `resolveAuthConfig` lo desactivaba, no había forma de
    iniciar sesión. Fix: `DEFAULT_AUTH_LOGIN_URL` en `insoft-config.ts`.

11. **OpenAPI en UI** — el visor parsea InSoft, no OpenAPI. Pintar «OpenAPI 3»
    como marca miente. Guardián: `runtime/invariants.test.ts` (3 tests).

12. **Búsqueda escondida por la navTab** — con query la pestaña activa filtraba
    los resultados. Fix: con query, `filterGroupsByNavTab` se salta.

13. **CSS `<link>` no preserva al repintar** — la versión «guardar el `<link>`
    antes del `replaceChildren` y reponerlo al final» se aplicó en todos los
    `#render()` manuales y **no bastaba**. Un `<link>` dentro de un shadow
    nunca bloquea el pintado del shadow: el navegador lo resuelve en
    segundo plano. Aunque el `<link>` sea la misma hoja ya cacheada, el
    repintado se ve sin estilos durante un frame. El fix real es propiedad
    del ShadowRoot, no un hijo: `shadow.adoptedStyleSheets = [hoja]`.
    `js/hojas.js` parchea `ShadowRoot.prototype.prepend` para los shadow
    roots del kit; los nuestros ya usan `adoptCss` directamente.

14. **`iswc-button` ignora atributos que no conoce** — `variant="ghost"` cuando
    el kit no acepta `ghost` se pinta con los valores por defecto sin
    error ni aviso. Lo mismo con `color="brandish"`. Verifica el enum en
    `is-webcomponents/src/components/actions/button.md` antes de usarlo.

15. **El IIFE de `data-modo` debe ir en `<head>`** — la primera vez que se
    intentó decidir hero vs app desde un `<script type="module">` al final
    del body, el primer frame pintaba el modo equivocado y luego saltaba
    al correcto. El IIFE plano en `<head>` lee `location.search` sincrónico
    y escribe `dataset.modo` antes de que el navegador pida ningún recurso.
    Mismo razonamiento que `boot.js`: el dato del modo es estado de UI
    sincrónico, no se puede diferir.

16. **El script final que quita el `hidden` debe ir después de los módulos**
    — si se pone antes de los `<script type="module" src="./dist/cdn/docs-*.js">`,
    el `<docs-app>` aparece con `hidden=false` mientras los componentes aún
    no están registrados: se ve el tag vacío hasta que carguen. Por eso el
    orden en `index.html` es: módulos → IIFE de un-hide.

17. **Cuerpo try-it `"null"`** — `skeletonFromSchema` caía a `null` en `$ref` sin
    example (p. ej. `QUERY /voces`). El editor hacía `JSON.stringify` y el usuario
    veía la palabra null, JSON inválido para un objeto. Fix: no volcar skeleton;
    `formatBodyExample` de `null` o `undefined` pinta `{ }` vacío. Guardián:
    `domain/domain.test.ts`.

18. **Adjuntos: picker general** — si la op admite archivos (`tryitAttachments`,
    multipart/octet-stream, schema `dataUrl`/`base64`) se pinta `<iswc-file-input
    multiple>` **sin** `accept=`. No hay lista MIME por endpoint. Empaquetado:
    `tryit-attach.ts` → FormData `files`+`body` o data URL en el JSON. `QUERY` de
    listado (sqlFiltering) **no** muestra picker. `api-fetch.ts` no pone
    `Content-Type` a mano sobre `FormData`.

19. **FileReader no existe en Node** — el polyfill de tests debe usar
    `arrayBuffer` + `btoa`. Un `FileReader` inventado no corre en `deno test`.

20. **`deno task test` completo puede no terminar** — JSDOM + `search-state` a veces
    cuelga tras los asserts. Un hang no es verde. Correr el archivo puntual
    (`domain/domain.test.ts`, `runtime/invariants.test.ts`, …).

## Seguridad de lo que se pinta

La spec es entrada no confiable. `html\`\`` escapa todo primitivo por defecto;
`raw()` es la excepción y solo para HTML ya saneado (`renderMarkdown`, que
escapa antes de componer). `docs-json` no ejecuta lo que resalta.

Las credenciales: el JWT va a `sessionStorage` (muere con la pestaña); las
credenciales de «recordarme» a `localStorage`, ofuscadas y **opt-in**. La
ofuscación replica el contrato del backend, no es cifrado — decirlo en la UI es
parte del contrato.

## Añadir un componente `docs-*`

1. `src/js/components/docs/<dominio>/docs-x.ts` + `src/js/components/docs/<dominio>/docs-x.css`.
2. Import en `src/js/components/docs/all.ts` (el build genera `all.min.js`).
3. Entrada en `docs/manifest.js` + `docs/previews/<dominio>/docs-x.html` (la página del
   sitio documental) + ficha `src/js/components/docs/<dominio>/docs-x.json` (esquema
   `iswc-preview/v1`) y su línea en `view/demo/manifest.json` (el playground).
4. Nada de esto va en `view/`: ahí solo hay vistas (páginas).
5. Si `#render()` es manual: `adoptCss(this.#root, import.meta.url)` al final
   de cada salida del render, y `precargarCss(import.meta.url)` junto al
   `define(...)`. Con `createComponent` no hay que hacer nada.
6. `deno task test` — `components/structure.test.ts` + `runtime/invariants.test.ts` + `components/docs.test.ts`
   verifican.

## Testing

`deno task test` compila y corre `deno test agents/tests/`. La suite entera puede
colgarse en JSDOM/`search-state`: un hang no cuenta como verde; corre el archivo.

| Archivo | Caza |
|---|---|
| `domain/openapi.test.ts` | Lectura de la spec: agrupación, orden, `$ref`, seguridad |
| `domain/domain.test.ts` | Filtros, URLs, errores HTTP, markdown, Postman, sesión, búsqueda, conn |
| `domain/postman-md.test.ts` | Conversión MD InSoft → Postman (`iswc-code`→fences; pipeline diagramas) |
| `domain/figura.test.ts` | El bloque `iswc-figura`: tipo, rutas del SVG y PNG, enlaces y avisos de error (puro, sin DOM) |
| `domain/insoft-config.test.ts` | Parser InSoft con fixture real + smoke contra la red |
| `domain/minidoc.test.ts` | Driver 2: vistas, pestañas de estado, cURL y que los dos drivers convivan |
| `domain/iss-docs-md.test.ts` | JSON → markdown / HTML de `GET /LLM.md` |
| `domain/iss-docs-parts.test.ts` | Piezas JSON `kind` meta/paths/config vs `assertIssDocsParts` |
| `components/render.test.ts` | Que el shadow se llene (jsdom, `is-*` sin registrar) |
| `components/docs.test.ts` | Que los documentos de la skill `llm-docs` no mienten: catálogo completo, enlaces vivos, reglas que el código sigue cumpliendo |
| `components/structure.test.ts` | Inventario: cada componente ↔ `index.html` ↔ `all.ts` ↔ preview ↔ CSS hermano |
| `components/naming.test.ts` | Renombre a iswc-docs: sin la nomenclatura anterior fuera de la capa de legado y de lo ajeno |
| `components/views-and-demo.test.ts` | W-VD-01..07: `view/` solo vistas, `view/demo/` es el playground con su catálogo |
| `components/docs-book.test.ts` | El visor de hojas markdown (`docs-book`): índice con buscador, estado `?s=`, índice de la hoja y scroll-spy |
| `components/css-adoption.test.ts` | `adoptCss`: hoja síncrona desde caché, una descarga por href, repintar no la pierde |
| `runtime/app.test.ts` | El ciclo completo de `docs-app` con la spec de demo real |
| `runtime/conn.test.ts` | `?conn=`: precedencia, override de paths, default ISS, conn > `<script>` |
| `runtime/json-cache.test.ts` | Cache local ≥24 h de los JSON del documento; fallback si la API cae |
| `runtime/login-providers.test.ts` | Login por servidor: el orquestador por defecto y los presets (`patyia-portal`) arman la petición que cada backend espera |
| `runtime/api-viewer.test.ts` | El visor de API (este repo es su único dueño): contrato estricto del documento, flujo por endpoint y atributos heredados |
| `runtime/invariants.test.ts` | Regresiones de bugs ya vistos (OpenAPI, flicker, auth, conn, spec por defecto) |
| `runtime/plugin.test.ts` | El contrato `iswc-plugin/v1`: manifiesto, vistas y carga del plugin |
| `runtime/pines.test.ts` | Pines congelados: un solo SHA del kit, ninguna ref mutable de CDN, tools vendorizadas al mismo SHA |
| `runtime/html-corto.test.ts` | Las páginas son cortas (≤ 40 líneas), arrancan con `page-boot`, lo que cargan está en git y sin tildes rotas |
| `runtime/html-sin-comentarios.test.ts` | Ningún HTML fuente lleva comentarios `<!-- -->` ni comentarios CSS en su `<style>` |
| `quality/styles.test.ts` | Hojas `.scss` sin colores literales ni tokens `--is-*`; escala y patrones desde `_tokens`/`_mixins` |
| `quality/color-standard.test.ts` | El color es un contrato: el mixin `variantes()` del núcleo, un token por componente y ninguna lista de familias propia |
| `quality/superficies.test.ts` | Quien pinta un fondo del tema dice el contexto de su letra (`superficie`/`papel`) y los radios salen de los tokens; las excepciones van con motivo |
| `quality/pie-palette.test.ts` | El markup es el mismo en todas las páginas (W-PIE-01) y la paleta la fija el kit |
| `quality/reparar-texto.test.ts` | El guion que arregla la codificación doble deshace una y dos vueltas y deja igual el texto sano |
| `quality/no-skips.test.ts` | Un salto es rojo: ninguna prueba del repo usa `t.skip`, `test.skip`, `skip:`, `ignore:` ni `.only` |
| `cdn.test.ts` | Artefactos públicos: `LLM.md`, `.d.ts`, `iss-docs-parts.ts`, convertidor `.min.js` |
| `sheets.test.ts` | El parche de `js/sheets.js` sobre los shadow roots del kit y el caché compartido |
| `e2e/embedded-viewer.test.ts` | El visor embebido en un host real (Playwright en Chromium headless; corre aparte: `deno task test:e2e`) |
| `e2e/contraste-minidoc.test.ts` | El minidoc se lee en claro, oscuro y Panda: texto 4.5 o más e iconos 3 o más (Playwright en Chromium headless; corre aparte: `deno task test:e2e`) |
| `e2e/demo-playground.test.ts` | El playground (`view/demo/`) abre el demo de un `docs-*`: título = tag, formulario de props, SKILL con el md real y el ojito en modal (Playwright en Chromium headless; corre aparte: `deno task test:e2e`) |
| `e2e/figura.test.ts` | Un bloque `iswc-figura` en `<docs-book>`: img perezosa con tamaño reservado y tres enlaces en pestaña nueva (Playwright en Chromium headless; corre aparte: `deno task test:e2e`) |
| `e2e/prerender-diagramas.test.ts` | El script `prerender-diagramas`: convierte una hoja de tres tipos, es idempotente y regenera solo el json que cambió (Playwright en Chromium headless; corre aparte: `deno task test:e2e`) |
| `e2e/previews.test.ts` | Las fichas de `docs/previews/`: todas se abren sin errores ni recursos que falten y pintan sus casos (Playwright en Chromium headless; corre aparte: `deno task test:e2e`) |

El patrón de fallo de este stack es siempre el mismo: **el artefacto se genera
bien y el contenido está mal**. Build verde, navegador contento, y el CSS no
llega, o el evento no salta, o el componente no está en la galería. Antes de
escribir un test nuevo, la pregunta útil es: *¿qué par de cosas puede
desincronizarse aquí sin que nada se rompa?*

## Gitignore y `agents/tests/`

`agents/tests/` no está ignorado por `.gitignore`: solo `agents/tests/*.tmp`,
`tests/coverage/` y `tests/.cache/`. El fixture real del ISS
(`agents/tests/insoft-config.sample.json`, 76 KB) vive dentro del repo
deliberadamente — `domain/insoft-config.test.ts` lo usa para cazar regresiones sin
necesidad de red.

Si en algún momento se mete el repo a git y el fixture resulta pesado, mover
solo el fixture a `.gitignore` con `!agents/tests/insoft-config.sample.json`
si se quiere commitear o `agents/tests/fixtures/*.sample.json` si se regenera en CI.
No ignorar `agents/tests/**/*.test.ts`: son contrato ejecutable.

## Windows

Commits con `-m "..."` plano; nada de heredocs de bash. `git show > archivo` en
PowerShell sale UTF-16 y el contenido «desaparece» al parsearlo — usar
`-Encoding utf8` o `execSync` desde Node.

## Pendiente — estándar demos/e2e iswc (auditoría 2026-09-03, NO ejecutado)

Estado verificado (sin cambios funcionales en esta ronda): consume el kit `is-*`
por CDN (`@sha40`; hosts RAG = GitHub Pages, ISS = jsDelivr) y su «galería» real
es el sitio documental (`docs/previews/*.html` + `docs/manifest.js`, HTML plano
que consume `dist/cdn/`). El e2e es Playwright determinista en Chromium headless (`agents/tests/e2e/embedded-viewer.test.ts`), sin IA
(`src/utils/health/e2e` ausente), ni harness de tests separado, ni demos JSON
`is-preview/v1` con controles; el playground de `view/demo/` es propio (no el del kit).

Cuando se ejecute, aplicar el estándar de apps iswc (piloto en PatyIA/app):
harness separado de la app, demos JSON-driven con controles (JSON → prop/attr),
e2e por componente con Playwright determinista (sin IA) en `src/utils/health/e2e`, sin `.env` (secretos
de rutas fijas) y servidor controlado (ataque a CF-worker: apuntar directo, sin
servidor local). Referencias:
`../is-webcomponents/specs/galeria/{spec,e2e,preview-cdn}.md` y
`PatyIA/app/specs/demo-preview-inventario.md`.

⚠ **No documentar como implementado.** Nota: varios `*.md` de este repo arrastran
mojibake UTF-8 histórico (legacy de re-escrituras PowerShell); corregirlo es
cambio de texto, fuera del alcance de una ronda funcional.
