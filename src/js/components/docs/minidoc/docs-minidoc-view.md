---
tag: docs-minidoc-view
tags:
  - docs-minidoc-view
category: minidoc
status: public
source: ./docs-minidoc-view.ts
style: ./docs-minidoc-view.scss
preview: ./docs-minidoc-view.json
---
# `<docs-minidoc-view>`

## Propósito

La operación entera como página de manual.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): la operación entera como página de manual.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-minidoc-view.js';
```

## Ejemplo mínimo

```html
<docs-minidoc-view></docs-minidoc-view>
<script type="module">
  document.querySelector('docs-minidoc-view').props = {"op": {"path": "/get", "method": "get", "operationId": "listar", "summary": "Listar terceros", "responses": {"200": {"description": "OK."}}, "description": "Devuelve la página solicitada del maestro de terceros."}, "spec": {"servers": [{"url": "https://httpbin.org"}], "components": {"securitySchemes": {"Bearer": {"type": "http", "scheme": "bearer"}}}, "info": {"title": "API de ejemplo", "version": "1.4.0", "description": "Documento de muestra del visor."}}, "grupo": "Terceros", "serverBase": "https://httpbin.org", "authEnabled": false, "docMd": "## Límites\n\nMáximo **100** elementos por pági;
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
| `op` | `object` | Dato del demo de la ficha (`docs-minidoc-view.json`). |
| `spec` | `object` | Dato del demo de la ficha (`docs-minidoc-view.json`). |
| `grupo` | `string` | Dato del demo de la ficha (`docs-minidoc-view.json`). |
| `serverBase` | `string` | Dato del demo de la ficha (`docs-minidoc-view.json`). |
| `authEnabled` | `boolean` | Dato del demo de la ficha (`docs-minidoc-view.json`). |
| `docMd` | `string` | Dato del demo de la ficha (`docs-minidoc-view.json`). |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-need-login` | según el evento | no |
