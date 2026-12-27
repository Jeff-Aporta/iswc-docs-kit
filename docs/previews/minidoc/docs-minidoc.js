import '../../../dist/cdn/js/components/docs/docs-minidoc.js';
import { section, montar } from '../../preview-kit.js';

const visor = document.createElement('docs-minidoc');
visor.conn = null;
visor.style.cssText = 'display:block;min-height:70vh;border:1px solid var(--iswc-border);border-radius:12px;overflow:hidden';
visor.setAttribute('conn', JSON.stringify({ apiBase: location.origin + '/api' }));

montar('docs-minidoc', 'Driver 2 del visor: índice a la izquierda, la operación elegida ocupando la página y la petición fija a la derecha. Alternativa completa a docs-app, no un modo suyo — leen el mismo documento y no comparten estado.', [
  section('Shell completo', 'Sin un servidor detrás enseña su estado de error, que es justo lo que debe hacer: decir qué URL falló en vez de quedarse en blanco.', visor),
]);
