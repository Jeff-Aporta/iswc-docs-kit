---
tag: docs-body
tags:
  - docs-body
category: operacion
status: public
source: ./docs-body.ts
style: ./docs-body.scss
preview: ./docs-body.json
---
# `<docs-body>`

## Propósito

Editor del cuerpo JSON de la petición.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): editor del cuerpo JSON de la petición.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-body.js';
```

## Ejemplo mínimo

```html
<docs-body></docs-body>
<script type="module">
  document.querySelector('docs-body').props = {"op": {"path": "/tercero", "method": "post", "operationId": "crear", "summary": "Crear tercero", "responses": {"200": {"description": "OK."}}, "requestBody": {"required": true, "content": {"application/json": {"example": {"nombre": "InSoft S.A.S."}}}}}, "value": "{\n  \"nombre\": \"InSoft S.A.S.\"\n}"};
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
| `op` | `object` | Dato del demo de la ficha (`docs-body.json`). |
| `value` | `string` | Dato del demo de la ficha (`docs-body.json`). |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-body-change` | según el evento | no |
