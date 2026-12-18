/**
 * <docs-driver-switch> — selector de presentación, para la cabecera.
 *
 * Vive suelto y no dentro de un driver porque los dos lo montan: `docs-minidoc` en su cabecera y
 * `docs-nav` en la de `docs-app`, en ambos casos a la izquierda del conmutador de tema. Si lo
 * tuviera uno de los dos, el otro tendría que importar a su hermano para no quedarse sin él.
 *
 * No monta nada: escribe la preferencia y emite `docs-driver-change`. Quien decide qué hacer con
 * eso es `docs-viewer`, que es el único que sabe dónde está montado el driver actual.
 */

import { createComponent, define, emitir, html } from '../../../base/component.js';
import { DRIVERS, driverMeta, readDriver, writeDriver } from '../../../core/config/driver.js';
import type { DocsDriver } from '../../../core/config/driver.js';

type Props = { /** Driver activo. Si va vacío se resuelve solo (URL → preferencia guardada → default). */ value: DocsDriver['id'] | ''; };

const DocsDriverSwitch = createComponent<Props>(
  import.meta.url,
  (root, { value }, host) => {
    const activo = value || readDriver();
    root.append(html`
      <iswc-select
        class="selector"
        size="small"
        value="${activo}"
        title="${driverMeta(activo).detail}"
        aria-label="Presentación de la documentación"
        oniswc-change=${(e: Event) => {
          const elegido = String((e.target as HTMLInputElement).value ?? '');
          writeDriver(elegido);
          emitir(host, 'docs-driver-change', { driver: driverMeta(elegido).id });
        }}
      >
        ${DRIVERS.map((d) => html`<iswc-option value="${d.id}" title="${d.detail}">${d.label}</iswc-option>`)}
      </iswc-select>
    `);
  },
  { value: '' },
  'docs-driver-switch',
);

define('docs-driver-switch', DocsDriverSwitch);
export { DocsDriverSwitch };
