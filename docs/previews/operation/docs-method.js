import '../../../dist/cdn/js/components/docs/docs-method.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const METODOS = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'];

const fila = (metodos) => {
  const div = document.createElement('div');
  div.style.cssText = 'display:flex;flex-wrap:wrap;gap:.5rem;align-items:center';
  div.append(...metodos.map((m) => create('docs-method', { method: m })));
  return div;
};

montar('docs-method', 'Chip del método HTTP. El ancho es fijo para que las rutas de una lista queden alineadas.', [
  section('Todos los métodos', 'Cada uno toma su color de METHOD_COLOR, la única tabla del proyecto.', fila(METODOS)),
  section('Método desconocido', 'Un verbo fuera de la tabla cae a neutral en vez de quedarse sin estilo.', fila(['trace'])),
]);
