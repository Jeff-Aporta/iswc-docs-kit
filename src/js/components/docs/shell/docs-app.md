---
tag: docs-app
tags:
  - docs-app
category: shell
status: public
source: ./docs-app.ts
style: ./docs-app.scss
preview: ./docs-app.json
---
# `<docs-app>`

## Propósito

Shell del visor en modo acordeón: tags, operaciones desplegables y pruebas. Se presenta con la vista completa.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): shell del visor en modo acordeón: tags, operaciones desplegables y pruebas. Se presenta con la vista completa.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-app.js';
```

## Ejemplo mínimo

```html
<iframe src="app/index.html" title="Visor app" style="width:100%;height:32rem;border:1px solid var(--iswc-border);border-radius:.5rem"></iframe>
```

## API

### Atributos y propiedades

#### Propiedades públicas

| Propiedad | Tipo | Notas |
| --- | --- | --- |
| `props` | `object` | Se asigna entero por propiedad, nunca por atributo: el setter repinta. |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-doc-reload` | según el evento | no |
| `docs-nav-tab` | según el evento | no |
| `docs-need-login` | según el evento | no |
| `docs-op-tab` | según el evento | no |
| `docs-op-toggle` | según el evento | no |
| `docs-reset` | según el evento | no |
| `docs-search` | según el evento | no |
| `docs-server-change` | según el evento | no |
| `docs-session-change` | según el evento | no |
