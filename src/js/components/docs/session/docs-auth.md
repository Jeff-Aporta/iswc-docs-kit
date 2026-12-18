---
tag: docs-auth
tags:
  - docs-auth
category: shell
status: public
source: ./docs-auth.ts
style: ./docs-auth.scss
preview: ./docs-auth.json
---
# `<docs-auth>`

## Propósito

Sesión JWT: chip de estado, diálogo de login y pegado de token.

Forma parte de la familia documental del plugin `iswc-docs-kit` (el visor de documentación de APIs).

## Cuándo usarlo

- Dentro del visor documental (`docs-viewer`, `docs-app`, `docs-minidoc`): sesión JWT: chip de estado, diálogo de login y pegado de token.
- En una página documental propia que arme sus piezas con los `docs-*`.

## Cuándo no usarlo

- Para interfaz general de una aplicación: usa los componentes `iswc-*` del kit.
- Para pintar un documento OpenAPI completo: monta `docs-viewer`, que ya compone esta pieza.

## Importación

```js
import './docs-auth.js';
```

## Ejemplo mínimo

```html
<docs-auth></docs-auth>
<script type="module">
  document.querySelector('docs-auth').props = {"authEnabled": true, "auth": {"enabled": true, "loginUrl": "https://main-orchestrator.example/api", "loginPath": "/auth/login", "loginKind": "portal"}, "session": null};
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
| `authEnabled` | `boolean` | Dato del demo de la ficha (`docs-auth.json`). |
| `auth` | `object` | Dato del demo de la ficha (`docs-auth.json`). |
| `session` | `null` | Dato del demo de la ficha (`docs-auth.json`). |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `docs-session-change` | según el evento | no |
