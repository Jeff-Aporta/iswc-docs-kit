---
tag: docs-book
tags:
  - docs-book
category: shell
status: public
source: ./docs-book.ts
style: ./docs-book.scss
preview: ./docs-book.json
---
# `<docs-book>`

## Propósito

El visor de documentación en markdown. Es el dueño de la lectura: el índice de hojas a la
izquierda, la hoja en el centro y el índice de la hoja a la derecha.

El armazón de tres zonas es `<docs-layout>` (de este mismo plugin) y el markdown lo pinta
`<iswc-md-render>` del kit. Aquí solo se decide qué se ve, cómo se navega y qué se recuerda.

## Cuándo usarlo

- Un repo o una carpeta de hojas markdown que quiera leer como un libro.
- Un sitio documental estático: basta una lista de hojas y el visor las pide.

## Cuándo no usarlo

- Un documento OpenAPI o un spec de API: eso es `<docs-app>` o `<docs-minidoc>`.
- Una vista con una sola columna: usa `<iswc-main>`.

## Importación

```js
import './docs-book.js';
```

## Ejemplo mínimo

```html
<docs-book brand="DER" main="README.md">
  <script type="application/json">
    ["README.md", "010-General/010-Arquitectura.md"]
  </script>
</docs-book>
```

La lista de hojas es un `<script type="application/json">` hijo: cada hoja es su ruta
relativa a la carpeta del visor. Las hojas se piden por `fetch` y se pintan con el render
del kit.

### Hojas embebidas

Una hoja puede venir escrita en la propia página, sin red:

```html
<docs-book brand="DER">
  <script type="application/json">["inicio.md"]</script>
  <script type="text/markdown" data-ruta="inicio.md">
    # Hola
  </script>
</docs-book>
```

Si una hoja embebida no está en la lista JSON, se añade al final del índice.

## API

### Atributos y propiedades

#### Propiedades públicas

| Propiedad | Tipo | Notas |
| --- | --- | --- |
| `hojas` | `string[]` | Rutas de las hojas, en orden de lectura. |
| `actual` | `string` | Ruta de la hoja abierta. |

| Atributo | Qué es |
| --- | --- |
| `brand` | El nombre de la app en la cabecera (una sola vez, junto al logo). |
| `logo` | URL de la imagen del logo. Gana sobre `icon`. |
| `icon` | Icono de Iconify para el logo si no hay `logo` (p. ej. `mdi:database`); por defecto `mdi:book-open-page-variant`. Toda app lleva logo: identidad siempre. Un hijo `slot="logo"` reemplaza ambos. |
| `main` | Hoja inicial (si la URL no pide otra). |
| `base` | Carpeta donde están las hojas; por defecto, la de la página. |
| `adjuntos` | Mapa `prefijo:carpeta` para los embeds: `er:999-Adjuntos`. |
| `color` | Variante estándar del kit: `brand` (por defecto), `neutral`, `success`, `warning`, `danger`, `info`, `error`. |

### Métodos

| Método | Qué hace |
| --- | --- |
| `abrir(ruta, opciones)` | Abre una hoja del libro. `opciones.push` decide si entra en el historial; `opciones.ancla`, a dónde se para. |
| `enfocarBusqueda()` | Pone el cursor en el buscador del índice. |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-book-page` | `{ ruta, titulo }` | no |

## Notas

- El estado vive en `?s=` (base64url, el mismo saco que usa el resto del ecosistema):
  `p` es la hoja y `a` el ancla. Navegar es `pushState`; el botón atrás del
  navegador devuelve al visor porque `subscribeUrlState` es el único que escucha
  `popstate`.
- Traduce el markdown antes de pintarlo: wikilinks `[[hoja]]`, `[[hoja|texto]]` y
  `[[hoja#ancla]]`; embeds `![[adjunto]]`; y los enlaces relativos pasan a ser relativos
  a la página que los pinta.
- El índice de la hoja (a la derecha) lo lleva el propio visor con un `IntersectionObserver`
  equivalente: mide las posiciones contra el contenedor que scrollea. El `<iswc-scrollspy>` del
  kit no sirve aquí porque no cruza shadow roots y los encabezados viven dentro del shadow del
  render.
- Los bloques de código los pinta el kit: `<iswc-code>` con botón de copiar.
- **Contraste 4.5:1.** Todo texto visible contrasta con el fondo que tiene debajo (el de la
  página o el del papel, según dónde caiga). Por eso el enlace del markdown no es el color de
  marca a secas sino `--iswc-brand-text` (el color de marca para texto, que el núcleo audita
  contra el fondo de la página), y el comentario del código sale de su propia superficie: el
  visor le pasa al bloque un `theme-config` con el comentario y el meta derivados de
  `--iswc-code-fg` y `--iswc-code-bg`. Sin colores fijos y sin CSS por paleta.
- **No pinta colores literales.** Pide tokens al kit y deja la paleta decidir:
  `data-palette` en `<html>` elige la paleta (el `brand` es su familia de color) y
  `data-theme` el tema claro/oscuro. El atributo `color` elige la familia
  (`brand` por defecto) y se resuelve a `--iswc-brand-soft`/`--iswc-brand-text` y
  compañía. El visor publica además `--iswc-docs-book-color`,
  `--iswc-docs-book-color-soft` y `--iswc-docs-book-color-text` para afinarlos
  desde CSS.
- El `<docs-layout>` de dentro va en otro shadow root: no ve los atributos del
  host, así que el visor le pasa la variante a mano.
- **El índice de la hoja no se queda vacío.** El render del kit puede llegar tarde (el tag
  viene por CDN): el visor espera al tag, espera la pintura del markdown y, si los encabezados
  llegan más tarde, repinta el índice en cuanto aparecen. La ventana de espera se rearma
  mientras el render siga cambiando: un render lento no deja el índice vacío.
- **Figuras (`iswc-figura`).** Un bloque cercado ```` ```iswc-figura ```` con
  `{ "tipo": "iswc-er", "src": "adjuntos/id.json", "alt": "…", "ancho": 960, "alto": 540 }` se pinta como un
  `<img>` del `id.svg` (hermano del JSON) con `loading="lazy"`, `decoding="async"` y el tamaño reservado, más una
  barra con tres enlaces que abren en pestaña nueva (`rel=noopener`): SVG, PNG e Interactivo. El interactivo es el
  visor por URL del data-kit con `?kind=<tipo>&src=<URL absoluta del JSON>`. `src` se resuelve contra la hoja. Un tipo
  desconocido o un `src` que no acabe en `.json` muestra un aviso (`role=alert`) y no pinta imagen. La lógica pura vive
  en `figura.ts`; la prueba e2e es `agents/tests/e2e/figura.test.ts`.
  Varias figuras entre dos `---` seguidos forman un `<iswc-tab-group>`: la etiqueta de cada pestaña es el `tab` de su figura (sin él, «Diagrama N»).
