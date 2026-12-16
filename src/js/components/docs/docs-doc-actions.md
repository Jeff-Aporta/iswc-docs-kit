---
tag: docs-doc-actions
tags:
  - docs-doc-actions
category: shell
status: public
source: ./docs-doc-actions.ts
style: ./docs-doc-actions.scss
preview: ./docs-doc-actions.json
---
# `<docs-doc-actions>`

## Propósito

Pastilla de la cabecera: descarga + recarga.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): pastilla de la cabecera: descarga + recarga.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-doc-actions.js';
```

## Ejemplo mínimo

```html
<docs-doc-actions></docs-doc-actions>
<script type="module">
  document.querySelector('docs-doc-actions').props = {"spec": {"servers": [{"url": "https://httpbin.org"}], "components": {"securitySchemes": {"Bearer": {"type": "http", "scheme": "bearer"}}}, "info": {"title": "API de ejemplo", "version": "1.4.0", "description": "Documento de muestra del visor."}}, "config": {"ns": "ISA", "brand": {"title": "ISWC Docs"}}};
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
| `spec` | `object` | Dato del demo de la ficha (`docs-doc-actions.json`). |
| `config` | `object` | Dato del demo de la ficha (`docs-doc-actions.json`). |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-doc-reload` | según el evento | no |
