---
tag: docs-method
tags:
  - docs-method
category: atomos
status: public
source: ./docs-method.ts
style: ./docs-method.scss
preview: ./docs-method.json
---
# `<docs-method>`

## Propósito

Chip del verbo HTTP. El ancho es fijo para que las rutas de una lista queden alineadas.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): chip del verbo HTTP. El ancho es fijo para que las rutas de una lista queden alineadas.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-method.js';
```

## Ejemplo mínimo

```html
<docs-method></docs-method>
<script type="module">
  document.querySelector('docs-method').props = {"method": "get"};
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
| `method` | `string` | Dato del demo de la ficha (`docs-method.json`). |

### Eventos

Este componente no emite eventos propios.

## Notas

- Un verbo fuera de la tabla (METHOD_COLOR) cae a neutral en vez de quedarse sin estilo.
