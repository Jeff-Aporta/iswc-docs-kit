---
tag: docs-home
tags:
  - docs-home
category: shell
status: public
source: ./docs-home.ts
style: ./docs-home.scss
preview: ./docs-home.json
---
# `<docs-home>`

## Propósito

Home del visor: info.description completa vía docs-doc.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): home del visor: info.description completa vía docs-doc.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-home.js';
```

## Ejemplo mínimo

```html
<docs-home></docs-home>
<script type="module">
  document.querySelector('docs-home').props = {"spec": {"servers": [{"url": "https://httpbin.org"}], "components": {"securitySchemes": {"Bearer": {"type": "http", "scheme": "bearer"}}}, "info": {"title": "API de ejemplo", "version": "1.4.0", "description": "Documento de muestra del visor."}}};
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
| `spec` | `object` | Dato del demo de la ficha (`docs-home.json`). |

### Eventos

Este componente no emite eventos propios.
