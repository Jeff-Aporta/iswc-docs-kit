---
tag: docs-layout
tags:
  - docs-layout
category: shell
status: public
source: ./docs-layout.ts
style: ./docs-layout.scss
preview: ./docs-layout.json
---
# `<docs-layout>`

## Propósito

Armazón de tres zonas del visor documental: índice a la izquierda, contenido al centro y panel
técnico a la derecha. Cada lateral es un `iswc-split-panel` arrastrable y, cuando la pantalla es
estrecha, se sirve como cajón.

Es el **único dueño** del layout documental del ecosistema: el plugin `iswc-docs-kit` lo publica
junto a `docs-nav` y `docs-viewer`, y ninguna otra pieza lo reimplementa.

## Cuándo usarlo

- Un driver del visor que necesite las tres zonas (índice, contenido y panel técnico).
- Una página documental que quiera los splits arrastrables y el colapso a cajón.

## Cuándo no usarlo

- Una vista con una sola columna: usa `iswc-main`.
- Una app con su propio shell de navegación: usa `iswc-app-shell`.

## Importación

```js
import './docs-layout.js';
```

## Ejemplo mínimo

```html
<docs-layout>
  <div slot="cabecera">Marca y búsqueda</div>
  <nav slot="inicio">Índice de endpoints</nav>
  <main slot="centro">Contenido</main>
  <aside slot="fin">Petición y respuesta</aside>
</docs-layout>
```

## API

### Atributos y propiedades

El componente no observa atributos: su forma la decide quien lo monta.

#### Propiedades públicas

| Propiedad | Tipo | Notas |
| --- | --- | --- |
| — | — | No hay propiedades públicas: el armazón se gobierna con los slots. |

### Slots

| Slot | Contenido |
| --- | --- |
| `cabecera` | Barra superior: marca, búsqueda y acciones del driver. |
| `inicio` | Zona izquierda: el índice de endpoints. |
| `centro` | Zona central: el contenido que hace scroll. |
| `fin` | Zona derecha: la petición y la respuesta. |

### Métodos

| Método | Qué hace |
| --- | --- |
| `abrir(lado)` | Abre como cajón el lateral indicado (`'inicio'` o `'fin'`). |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-layout-modo` | `{ inicio: 'cajon' \| 'panel', fin: 'cajon' \| 'panel' }` | no |

## Notas

- El ancho de los laterales se recuerda en `localStorage` con las claves `docs:split:inicio` y
  `docs:split:fin:v2`.
- El colapso es escalonado: primero se va el panel técnico y después el índice.
- Los umbrales de ancho son de ventana (`87.5rem` y `60rem`), no del componente.
