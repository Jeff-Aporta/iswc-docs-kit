---
tag: docs-driver-switch
tags:
  - docs-driver-switch
category: shell
status: public
source: ./docs-driver-switch.ts
style: ./docs-driver-switch.scss
preview: ./docs-driver-switch.json
---
# `<docs-driver-switch>`

## Propósito

Selector de presentación (app / minidoc). No monta nada: emite docs-driver-change.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): selector de presentación (app / minidoc). No monta nada: emite docs-driver-change.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-driver-switch.js';
```

## Ejemplo mínimo

```html
<docs-driver-switch></docs-driver-switch>
<script type="module">
  document.querySelector('docs-driver-switch').props = {"value": "app"};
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
| `value` | `string` | Dato del demo de la ficha (`docs-driver-switch.json`). |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-driver-change` | según el evento | no |
