---
tag: docs-doc-reload
tags:
  - docs-doc-reload
category: shell
status: public
source: ./docs-doc-reload.ts
style: ./docs-doc-reload.scss
preview: ./docs-doc-reload.json
---
# `<docs-doc-reload>`

## Propósito

Actualiza el JSON del documento desde la API. Solo icono; invalida el caché local de 24 h.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): actualiza el JSON del documento desde la API. Solo icono; invalida el caché local de 24 h.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-doc-reload.js';
```

## Ejemplo mínimo

```html
<docs-doc-reload></docs-doc-reload>
```

## API

### Atributos y propiedades

#### Propiedades públicas

| Propiedad | Tipo | Notas |
| --- | --- | --- |
| `props` | `object` | Se asigna entero por propiedad, nunca por atributo: el setter repinta. |

### Eventos

Este componente no emite eventos propios.

## Notas

- Emite docs-doc-reload (composed). Quien carga el documento es el driver.
