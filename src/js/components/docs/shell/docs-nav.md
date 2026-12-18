---
tag: docs-nav
tags:
  - docs-nav
category: shell
status: public
source: ./docs-nav.ts
style: ./docs-nav.scss
preview: ./docs-nav.json
---
# `<docs-nav>`

## Propósito

Barra superior del visor: marca, secciones, búsqueda y acciones (descargas, sesión, tema y
selector de presentación). Es la pieza que traduce las acciones de la barra a los eventos del
driver.

Forma parte de la familia documental del plugin `iswc-docs-kit`, junto a `docs-layout` y
`docs-viewer`.

## Cuándo usarlo

- El driver del visor que monte su barra superior.
- Una página documental que necesite marca, secciones y búsqueda en la misma fila.

## Cuándo no usarlo

- Una barra de navegación de aplicación: usa `iswc-app-nav`.
- Un formulario de búsqueda con su propio campo: usa `iswc-input`.

## Importación

```js
import './docs-nav.js';
```

## Ejemplo mínimo

```html
<docs-nav></docs-nav>
<script type="module">
  const nav = document.querySelector('docs-nav');
  nav.props = { brand: { title: 'Mi API' }, tabs: [], activeTab: '', query: '' };
</script>
```

## API

### Atributos y propiedades

#### Propiedades públicas

| Propiedad | Tipo | Notas |
| --- | --- | --- |
| `props` | `object` | Se asigna entero por propiedad, nunca por atributo. |

La forma de `props`:

| Clave | Tipo | Qué pinta |
| --- | --- | --- |
| `brand` | `{ icon?, title?, subtitle? }` | Marca de la barra. |
| `tabs` | `{ id, label, icon? }[]` | Secciones: solo se muestran si hay más de una. |
| `activeTab` | `string` | Sección activa. |
| `query` | `string` | Texto de la búsqueda. |
| `spec` | `object \| null` | Documento abierto: de ahí sale el título por defecto. |
| `config` | `object` | Configuración del visor (para las descargas). |
| `authEnabled` | `boolean` | Si hay sesión que pintar. |
| `auth` | `object` | Configuración de la sesión. |
| `session` | `object \| null` | Sesión actual. |

### Métodos

| Método | Qué hace |
| --- | --- |
| `abrirLogin(hint?)` | Abre el diálogo de login cuando una operación reclama sesión. |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-nav-tab` | `{ tab: string }` | no |
| `docs-search` | `{ query: string }` | no |
| `docs-reset` | `null` | no |
| `docs-session-change` | la sesión que cambia | no |

## Notas

- La búsqueda se emite en cada tecla: filtrar es una operación en memoria sobre un array ya
  construido, y retrasarla se nota como lentitud sin ahorrar nada.
- `docs-nav` no repinta cuando lo único que cambia es `query`: el campo de búsqueda lo escribe el
  usuario en ese mismo shadow, y repintar le quitaría el foco en cada tecla.
