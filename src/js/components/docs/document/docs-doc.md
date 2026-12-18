---
tag: docs-doc
tags:
  - docs-doc
category: atomos
status: public
source: ./docs-doc.ts
style: ./docs-doc.scss
preview: ./docs-doc.json
---
# `<docs-doc>`

## Propósito

Prosa Markdown vía iswc-md-render (con HTML embebido del kit).

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): prosa Markdown vía iswc-md-render (con HTML embebido del kit).
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-doc.js';
```

## Ejemplo mínimo

```html
<docs-doc></docs-doc>
<script type="module">
  document.querySelector('docs-doc').props = {"markdown": "## Título\n\nTexto **en negrita** y `código`.\n\n- uno\n- dos"};
</script>
```

## API

### Atributos y propiedades

#### Propiedades públicas

| Propiedad | Tipo | Notas |
| --- | --- | --- |
| `props` | `object` | Se asigna entero por propiedad, nunca por atributo: el setter repinta. |

La forma de `props`:

| Clave | Tipo | Qué pinta |
| --- | --- | --- |
| `markdown` | `string` | Dato del demo de la ficha (`docs-doc.json`). |

### Eventos

Este componente no emite eventos propios.
