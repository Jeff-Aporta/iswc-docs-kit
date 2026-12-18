---
tag: docs-try
tags:
  - docs-try
category: operacion
status: public
source: ./docs-try.ts
style: ./docs-try.scss
preview: ./docs-try.json
---
# `<docs-try>`

## Propósito

Arma la petición, la ejecuta y enseña la respuesta.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): arma la petición, la ejecuta y enseña la respuesta.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-try.js';
```

## Ejemplo mínimo

```html
<docs-try></docs-try>
<script type="module">
  document.querySelector('docs-try').props = {"op": {"path": "/get", "method": "get", "operationId": "listar", "summary": "Listar", "responses": {"200": {"description": "OK."}}, "parameters": [{"name": "search", "in": "query", "description": "Texto libre.", "schema": {"type": "string"}, "example": "insoft"}, {"name": "limit", "in": "query", "schema": {"type": "integer", "default": 25}}]}, "spec": {"servers": [{"url": "https://httpbin.org"}], "components": {"securitySchemes": {"Bearer": {"type": "http", "scheme": "bearer"}}}, "info": {"title": "API de ejemplo", "version": "1.4.0", "description": "Documento de muestra del visor."}}, "serve;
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
| `op` | `object` | Dato del demo de la ficha (`docs-try.json`). |
| `spec` | `object` | Dato del demo de la ficha (`docs-try.json`). |
| `serverBase` | `string` | Dato del demo de la ficha (`docs-try.json`). |
| `authEnabled` | `boolean` | Dato del demo de la ficha (`docs-try.json`). |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-body` | según el evento | no |
| `docs-body-change` | según el evento | no |
| `docs-dialog-confirm` | según el evento | no |
| `docs-need-login` | según el evento | no |
| `docs-param-change` | según el evento | no |
| `docs-params` | según el evento | no |

## Notas

- Los métodos que escriben piden confirmación antes de dispararse. Sin sesión, el componente emite docs-need-login en vez de lanzar una petición condenada a 401.
