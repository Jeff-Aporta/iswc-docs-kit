import '../../../dist/cdn/js/components/docs/docs-doc-reload.js';
import { section, montar } from '../../preview-kit.js';

const eco = document.getElementById('eco');
const btn = document.createElement('docs-doc-reload');
btn.addEventListener('docs-doc-reload', () => {
  eco.textContent = 'Emitió docs-doc-reload. docs-app / docs-minidoc recargan con force (cache 24 h invalidado).';
});

montar('docs-doc-reload', 'Actualiza el JSON del documento desde la API. Solo icono; invalida el cache local de 24 h.', [
  section('Icono', 'Dispara docs-doc-reload (composed). Quien carga el documento es el driver.', btn),
]);
