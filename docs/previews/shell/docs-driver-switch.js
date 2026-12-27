import '../../../dist/cdn/js/components/docs/docs-driver-switch.js';
import { section, montar } from '../../preview-kit.js';
import { DRIVERS } from '../../../dist/cdn/js/core/driver.js';

const eco = document.createElement('p');
eco.style.cssText = 'margin:0;color:var(--iswc-text-soft);font-size:.9375rem';
eco.textContent = 'Sin cambios todavia.';

const sel = document.createElement('docs-driver-switch');
sel.addEventListener('docs-driver-change', (e) => {
  eco.textContent = 'Emitio docs-driver-change con driver=' + e.detail.driver + '. Quien monta el driver es docs-viewer, no este selector.';
});

montar('docs-driver-switch', 'Selector de presentacion. Vive en la cabecera de los dos drivers, a la izquierda del conmutador de tema. No monta nada: escribe la preferencia y emite docs-driver-change.', [
  section('Selector', 'Opciones: ' + DRIVERS.map((d) => d.label).join(' / ') + '.', sel),
  section('Que emite', 'El evento sube atravesando el shadow hasta docs-viewer, que es quien reemplaza el driver montado.', eco),
]);
