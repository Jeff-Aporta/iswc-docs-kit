---
tag: docs-params
tags:
  - docs-params
category: operacion
status: public
source: ./docs-params.ts
style: ./docs-params.scss
preview: ./docs-params.json
---
# `<docs-params>`

## Propósito

Campos de parámetros. Es controlado: no guarda los valores, los emite en docs-param-change.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): campos de parámetros. Es controlado: no guarda los valores, los emite en docs-param-change.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-params.js';
```

## Ejemplo mínimo

```html
<docs-params></docs-params>
<script type="module">
  document.querySelector('docs-params').props = {"params": [{"name": "itercero", "in": "path", "required": true, "description": "Identificador interno.", "schema": {"type": "integer"}, "example": 810000630}, {"name": "search", "in": "query", "description": "Texto libre.", "schema": {"type": "string"}}, {"name": "estado", "in": "query", "schema": {"type": "string", "enum": ["todos", "activos", "inactivos"], "default": "activos"}}, {"name": "X-Request-Id", "in": "header", "schema": {"type": "string"}}], "values": {"itercero": "810000630", "estado": "activos"}, "titulo": "Parámetros"};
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
| `params` | `array` | Dato del demo de la ficha (`docs-params.json`). |
| `values` | `object` | Dato del demo de la ficha (`docs-params.json`). |
| `titulo` | `string` | Dato del demo de la ficha (`docs-params.json`). |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-param-change` | según el evento | no |
