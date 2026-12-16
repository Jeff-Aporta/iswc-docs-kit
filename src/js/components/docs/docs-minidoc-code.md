---
tag: docs-minidoc-code
tags:
  - docs-minidoc-code
category: minidoc
status: public
source: ./docs-minidoc-code.ts
style: ./docs-minidoc-code.scss
preview: ./docs-minidoc-code.json
---
# `<docs-minidoc-code>`

## Propósito

La petición y la respuesta, como bloques copiables.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): la petición y la respuesta, como bloques copiables.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-minidoc-code.js';
```

## Ejemplo mínimo

```html
<docs-minidoc-code></docs-minidoc-code>
<script type="module">
  document.querySelector('docs-minidoc-code').props = {"op": {"path": "/get", "method": "get", "operationId": "listar", "summary": "Listar terceros", "responses": {"200": {"description": "OK."}}}, "spec": {"servers": [{"url": "https://httpbin.org"}], "components": {"securitySchemes": {"Bearer": {"type": "http", "scheme": "bearer"}}}, "info": {"title": "API de ejemplo", "version": "1.4.0", "description": "Documento de muestra del visor."}}, "serverBase": "https://httpbin.org", "requiereBearer": true};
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
| `op` | `object` | Dato del demo de la ficha (`docs-minidoc-code.json`). |
| `spec` | `object` | Dato del demo de la ficha (`docs-minidoc-code.json`). |
| `serverBase` | `string` | Dato del demo de la ficha (`docs-minidoc-code.json`). |
| `requiereBearer` | `boolean` | Dato del demo de la ficha (`docs-minidoc-code.json`). |

### Eventos

Este componente no emite eventos propios.
