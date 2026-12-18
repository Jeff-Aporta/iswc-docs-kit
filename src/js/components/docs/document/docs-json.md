---
tag: docs-json
tags:
  - docs-json
category: atomos
status: public
source: ./docs-json.ts
style: ./docs-json.scss
preview: ./docs-json.json
---
# `<docs-json>`

## Propósito

Bloque JSON con resaltado y botón de copiar.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): bloque JSON con resaltado y botón de copiar.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-json.js';
```

## Ejemplo mínimo

```html
<docs-json></docs-json>
<script type="module">
  document.querySelector('docs-json').props = {"value": "{\n  \"ok\": true,\n  \"total\": 7\n}", "maxHeight": "12rem"};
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
| `value` | `string` | Dato del demo de la ficha (`docs-json.json`). |
| `maxHeight` | `string` | Dato del demo de la ficha (`docs-json.json`). |

### Eventos

Este componente no emite eventos propios.
