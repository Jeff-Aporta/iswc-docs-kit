---
tag: docs-server
tags:
  - docs-server
category: shell
status: public
source: ./docs-server.ts
style: ./docs-server.scss
preview: ./docs-server.json
---
# `<docs-server>`

## Propósito

Selector del host contra el que se prueba. El campo es libre.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): selector del host contra el que se prueba. El campo es libre.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-server.js';
```

## Ejemplo mínimo

```html
<docs-server></docs-server>
<script type="module">
  document.querySelector('docs-server').props = {"value": "https://httpbin.org", "options": ["https://httpbin.org", "http://localhost:5502/api", "https://api.contapyme.com/api"]};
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
| `value` | `string` | Dato del demo de la ficha (`docs-server.json`). |
| `options` | `array` | Dato del demo de la ficha (`docs-server.json`). |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-server-change` | según el evento | no |
