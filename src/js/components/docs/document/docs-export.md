---
tag: docs-export
tags:
  - docs-export
category: shell
status: public
source: ./docs-export.ts
style: ./docs-export.scss
preview: ./docs-export.json
---
# `<docs-export>`

## Propósito

Descargas: documento JSON, Postman y colección IS.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): descargas: documento JSON, Postman y colección IS.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-export.js';
```

## Ejemplo mínimo

```html
<docs-export></docs-export>
<script type="module">
  document.querySelector('docs-export').props = {"spec": {"servers": [{"url": "https://httpbin.org"}], "components": {"securitySchemes": {"Bearer": {"type": "http", "scheme": "bearer"}}}, "info": {"title": "API de ejemplo", "version": "1.4.0", "description": "Documento de muestra del visor."}}, "config": {"ns": "ISA", "brand": {"title": "ISWC Docs"}}};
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
| `spec` | `object` | Dato del demo de la ficha (`docs-export.json`). |
| `config` | `object` | Dato del demo de la ficha (`docs-export.json`). |

### Eventos

Este componente no emite eventos propios.
