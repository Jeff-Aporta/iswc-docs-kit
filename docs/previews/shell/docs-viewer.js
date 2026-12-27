import '../../../dist/cdn/js/components/docs/docs-viewer.js';
import { section, montar } from '../../preview-kit.js';
import { DRIVERS, readDriver } from '../../../dist/cdn/js/core/driver.js';

const visor = document.createElement('docs-viewer');
visor.setAttribute('conn', JSON.stringify({ apiBase: location.origin + '/api' }));
visor.style.cssText = 'display:block;min-height:60vh;border:1px solid var(--iswc-border);border-radius:12px;overflow:hidden;position:relative';

const resumen = document.createElement('p');
resumen.style.cssText = 'margin:0;color:var(--iswc-text-soft);font-size:.9375rem';
resumen.textContent =
  'Driver activo al cargar: ' + readDriver() + '. Disponibles: ' +
  DRIVERS.map((d) => d.id + ' (' + d.label + ')').join(', ') + '.';

montar('docs-viewer', 'Envoltura de los dos drivers. Saca un selector fijo abajo a la izquierda para cambiar de presentacion en caliente, y recuerda la eleccion en ?driver= y en localStorage. El selector no vive dentro de ningun driver: es una preferencia del lector, por encima de los dos.', [
  section('Que driver esta activo', 'Se resuelve de la URL, luego de la preferencia guardada, luego el de por defecto.', resumen),
  section('Conmutador en vivo', 'Cambiar la vista destruye y recrea el driver; la operacion abierta y el servidor viajan por la URL, asi que la vista nueva aterriza donde estaba la anterior.', visor),
]);
