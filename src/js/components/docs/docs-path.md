---
tag: docs-path
tags:
  - docs-path
category: atomos
status: public
source: ./docs-path.ts
style: ./docs-path.scss
preview: ./docs-path.json
---
# `<docs-path>`

## Propósito

Ruta con los {parámetros} resaltados.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): ruta con los {parámetros} resaltados.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-path.js';
```

## Ejemplo mínimo

```html
<docs-path></docs-path>
<script type="module">
  document.querySelector('docs-path').props = {"path": "/tercero/{itercero}"};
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
| `path` | `string` | Dato del demo de la ficha (`docs-path.json`). |

### Eventos

Este componente no emite eventos propios.
