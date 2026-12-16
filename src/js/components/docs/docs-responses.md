---
tag: docs-responses
tags:
  - docs-responses
category: operacion
status: public
source: ./docs-responses.ts
style: ./docs-responses.scss
preview: ./docs-responses.json
---
# `<docs-responses>`

## Propósito

Respuestas DECLARADAS (documentación, no el resultado de una llamada).

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): respuestas DECLARADAS (documentación, no el resultado de una llamada).
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-responses.js';
```

## Ejemplo mínimo

```html
<docs-responses></docs-responses>
<script type="module">
  document.querySelector('docs-responses').props = {"responses": {"200": {"description": "Operación completada."}, "400": {"description": "Parámetros inválidos."}, "404": {"description": "No encontrado."}}};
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
| `responses` | `object` | Dato del demo de la ficha (`docs-responses.json`). |

### Eventos

Este componente no emite eventos propios.
