---
tag: docs-operation
tags:
  - docs-operation
category: operacion
status: public
source: ./docs-operation.ts
style: ./docs-operation.scss
preview: ./docs-operation.json
---
# `<docs-operation>`

## Propósito

Tarjeta desplegable de una operación. El cuerpo se monta al abrir, no al pintar la lista.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): tarjeta desplegable de una operación. El cuerpo se monta al abrir, no al pintar la lista.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-operation.js';
```

## Ejemplo mínimo

```html
<docs-operation></docs-operation>
<script type="module">
  document.querySelector('docs-operation').props = {"op": {"path": "/get", "method": "get", "operationId": "listar", "summary": "Listar terceros", "responses": {"200": {"description": "OK."}}, "description": "Devuelve la página solicitada del maestro de terceros.", "parameters": [{"name": "search", "in": "query", "schema": {"type": "string"}}]}, "spec": {"servers": [{"url": "https://httpbin.org"}], "components": {"securitySchemes": {"Bearer": {"type": "http", "scheme": "bearer"}}}, "info": {"title": "API de ejemplo", "version": "1.4.0", "description": "Documento de muestra del visor."}}, "serverBase": "https://httpbin.org", "authEnabled": fals;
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
| `op` | `object` | Dato del demo de la ficha (`docs-operation.json`). |
| `spec` | `object` | Dato del demo de la ficha (`docs-operation.json`). |
| `serverBase` | `string` | Dato del demo de la ficha (`docs-operation.json`). |
| `authEnabled` | `boolean` | Dato del demo de la ficha (`docs-operation.json`). |
| `abierto` | `boolean` | Dato del demo de la ficha (`docs-operation.json`). |
| `tab` | `string` | Dato del demo de la ficha (`docs-operation.json`). |
| `docMd` | `string` | Dato del demo de la ficha (`docs-operation.json`). |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-need-login` | según el evento | no |
| `docs-op-tab` | según el evento | no |
| `docs-op-toggle` | según el evento | no |
