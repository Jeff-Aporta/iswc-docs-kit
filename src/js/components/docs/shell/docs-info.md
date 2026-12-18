---
tag: docs-info
tags:
  - docs-info
category: shell
status: public
source: ./docs-info.ts
style: ./docs-info.scss
preview: ./docs-info.json
---
# `<docs-info>`

## Propósito

Cabecera del documento en docs-app: título, versión y info.description.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): cabecera del documento en docs-app: título, versión y info.description.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-info.js';
```

## Ejemplo mínimo

```html
<docs-info></docs-info>
<script type="module">
  document.querySelector('docs-info').props = {"spec": {"servers": [{"url": "https://httpbin.org"}], "components": {"securitySchemes": {"Bearer": {"type": "http", "scheme": "bearer"}}}, "info": {"title": "API de ejemplo", "version": "1.4.0", "description": "Documento de muestra del visor."}}};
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
| `spec` | `object` | Dato del demo de la ficha (`docs-info.json`). |

### Eventos

Este componente no emite eventos propios.
