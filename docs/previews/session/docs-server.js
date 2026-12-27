import '../../../dist/cdn/js/components/docs/docs-server.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const conLog = (props) => {
  const nodo = create('docs-server', props);
  const log = registrarEventos(nodo, ['docs-server-change']);
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:grid;gap:.6rem';
  wrap.append(nodo, log);
  return wrap;
};

montar('docs-server', 'Selector del host contra el que se prueba. El campo es libre porque una spec pública casi nunca lista el entorno local.', [
  section('Con varias bases conocidas', 'Escribe una URL o elige del menú.',
    conLog({ value: 'https://httpbin.org', options: ['https://httpbin.org', 'http://localhost:5502/api', 'https://api.contapyme.com/api'] })),
  section('Base única', 'Con una sola opción el menú no aparece: sería un desplegable de un elemento.',
    conLog({ value: 'https://httpbin.org', options: ['https://httpbin.org'] })),
]);
