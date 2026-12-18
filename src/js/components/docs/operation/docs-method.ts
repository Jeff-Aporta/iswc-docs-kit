/**
 * <docs-method> — chip del método HTTP.
 *
 * Ancho fijo ≈ `DELETE` (verbo más largo) para alinear la columna de títulos
 * sin el sobrante de un rem arbitrario grande.
 */

import { createComponent, define, html } from '../../../base/component.js';
import { METHOD_COLOR } from '../../../domain/spec/openapi.js';

type Props = { method: string; };

const DocsMethod = createComponent<Props>(
  import.meta.url,
  (root, { method }) => {
    const m = String(method ?? '').toLowerCase();
    root.append(html`
      <iswc-tag class="metodo" color="${METHOD_COLOR[m] ?? 'neutral'}" variant="filled" data-method="${m}">
        ${m.toUpperCase()}
      </iswc-tag>
    `);
  },
  { method: 'get' },
  'docs-method',
);

define('docs-method', DocsMethod);
export { DocsMethod };
