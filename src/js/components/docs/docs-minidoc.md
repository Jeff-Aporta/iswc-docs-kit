---
tag: docs-minidoc
tags:
  - docs-minidoc
category: minidoc
status: public
source: ./docs-minidoc.ts
style: ./docs-minidoc.scss
preview: ./docs-minidoc.json
---
# `<docs-minidoc>`

## Propósito

Driver 2: shell de vistas (índice, operación, código). Se presenta con la vista completa.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): driver 2: shell de vistas (índice, operación, código). Se presenta con la vista completa.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-minidoc.js';
```

## Ejemplo mínimo

```html
<iframe src="minidoc/index.html" title="Visor minidoc" style="width:100%;height:32rem;border:1px solid var(--iswc-border);border-radius:.5rem"></iframe>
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
| `docs-session-change` | según el evento | no |
