---
tag: docs-tag-group
tags:
  - docs-tag-group
category: shell
status: public
source: ./docs-tag-group.ts
style: ./docs-tag-group.scss
preview: ./docs-tag-group.json
---
# `<docs-tag-group>`

## Propósito

Un tag con sus operaciones. Si declara x-isa-subgroups se reparten en subcarpetas con su orden.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): un tag con sus operaciones. Si declara x-isa-subgroups se reparten en subcarpetas con su orden.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-tag-group.js';
```

## Ejemplo mínimo

```html
<docs-tag-group></docs-tag-group>
<script type="module">
  document.querySelector('docs-tag-group').props = {"group": {"name": "Terceros", "description": "Consulta y mantenimiento del maestro.", "meta": {}, "operations": [{"path": "/get", "method": "get", "operationId": "listarTerceros", "summary": "Listar terceros", "responses": {"200": {"description": "OK."}}}, {"path": "/post", "method": "post", "operationId": "crearTercero", "summary": "Crear tercero", "responses": {"200": {"description": "OK."}}}], "subgroups": []}, "spec": {"servers": [{"url": "https://httpbin.org"}], "components": {"securitySchemes": {"Bearer": {"type": "http", "scheme": "bearer"}}}, "info": {"title": "API de ejemplo", "versi;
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
| `group` | `object` | Dato del demo de la ficha (`docs-tag-group.json`). |
| `spec` | `object` | Dato del demo de la ficha (`docs-tag-group.json`). |
| `serverBase` | `string` | Dato del demo de la ficha (`docs-tag-group.json`). |
| `authEnabled` | `boolean` | Dato del demo de la ficha (`docs-tag-group.json`). |
| `docIndex` | `object` | Dato del demo de la ficha (`docs-tag-group.json`). |
| `opAbierta` | `string` | Dato del demo de la ficha (`docs-tag-group.json`). |
| `opTab` | `string` | Dato del demo de la ficha (`docs-tag-group.json`). |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-need-login` | según el evento | no |
| `docs-op-tab` | según el evento | no |
| `docs-op-toggle` | según el evento | no |
