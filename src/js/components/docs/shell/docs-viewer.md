---
tag: docs-viewer
tags:
  - docs-viewer
category: shell
status: public
source: ./docs-viewer.ts
style: ./docs-viewer.scss
preview: ./docs-viewer.json
---
# `<docs-viewer>`

## Propósito

Envoltura que monta el driver elegido (la lista de endpoints o la minidoc) y deja cambiarlo en
caliente. Es la pieza que hace de frontera entre el anfitrión y el driver: quien monta el visor
no necesita saber cuál de los dos hay debajo.

Forma parte de la familia documental del plugin `iswc-docs-kit`, junto a `docs-layout` y
`docs-nav`.

## Cuándo usarlo

- Una página que monte el visor y quiera poder cambiar de presentación.
- Un anfitrión que queme el documento en el atributo `doc` y lo deje cambiar de driver.

## Cuándo no usarlo

- Una vista que ya sabe qué driver quiere: monta `docs-app` o `docs-minidoc` directamente.

## Importación

```js
import './docs-viewer.js';
```

## Ejemplo mínimo

```html
<docs-viewer></docs-viewer>
<script type="module">
  const viewer = document.querySelector('docs-viewer');
  viewer.doc = { openapi: '3.0.0', info: { title: 'Mi API' }, paths: {} };
</script>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `doc` | JSON | Documento quemado en el atributo; si viene, `conn` se ignora. |
| `conn` | JSON | Conexión al API; solo para demos y `?conn=`. |

#### Propiedades públicas

| Propiedad | Tipo | Notas |
| --- | --- | --- |
| `doc` | `object \| null` | Documento que se pinta; gana sobre `conn`. |
| `conn` | `object \| null` | Conexión al API. |
| `driver` | `'app' \| 'minidoc'` | Driver montado; se recuerda entre sesiones. |

### Eventos

El componente no emite eventos: escucha `docs-driver-change` del `docs-driver-switch` y cambia el
driver montado.

## Notas

- El driver se elige con `docs-driver-switch`, en la barra de `docs-nav`.
- Los dos drivers son alternativas completas, no modos: leen el mismo documento con el mismo
  dominio y no comparten estado.
