/**
 * all.ts — barril de los componentes `docs-*`.
 *
 * Solo lo usa el build para producir `dist/cdn/all.min.js`: un único
 * `<script type="module">` en lugar de listar cada archivo. El CSS **no** entra
 * en el bundle; cada componente lo sigue pidiendo desde `dist/cdn/components/docs/<tag>.css`,
 * así que ese directorio tiene que estar publicado.
 *
 * El `setCssBase` va primero y en su propia sentencia: dentro del bundle todos los módulos
 * comparten `import.meta.url`, que apunta a `all.min.js` en la raíz del CDN, y sin fijar la
 * base los componentes buscarían sus hojas en `dist/cdn/` en vez de en `components/docs/`.
 * Los `import` se ejecutan en orden, así que la base queda puesta antes de que ningún
 * componente registre su tag y precargue su hoja.
 */

import { setCssBase } from '../../base/component.js';

setCssBase(new URL('./', import.meta.url).href);

await import('./operation/docs-method.js');
await import('./operation/docs-path.js');
await import('./document/docs-json.js');
await import('./document/docs-doc.js');
await import('./shell/docs-home.js');
await import('./operation/docs-params.js');
await import('./operation/docs-body.js');
await import('./operation/docs-responses.js');
await import('./operation/docs-try.js');
await import('./operation/docs-operation.js');
await import('./shell/docs-tag-group.js');
await import('./shell/docs-info.js');
await import('./session/docs-server.js');
await import('./session/docs-auth.js');
await import('./document/docs-export.js');
await import('./document/docs-doc-reload.js');
await import('./document/docs-doc-actions.js');
await import('./shell/docs-nav.js');
await import('./shell/docs-app.js');

// Segundo driver: mismo documento, presentación por vistas. Se registra junto al de acordeones
// para que una página pueda montar cualquiera de los dos sin pedir otro bundle.
await import('./minidoc/docs-minidoc-code.js');
await import('./minidoc/docs-minidoc-view.js');
await import('./minidoc/docs-minidoc.js');

// Armazon de tres zonas y selector de presentacion, compartidos por los dos drivers.
await import('./shell/docs-layout.js');
await import('./document/docs-book.js');
await import('./shell/docs-driver-switch.js');

// Envoltura que monta uno u otro.
await import('./shell/docs-viewer.js');