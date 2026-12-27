import '../../../dist/cdn/js/components/docs/docs-params.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const params = [
  { name: 'itercero', in: 'path', required: true, description: 'Identificador interno.', schema: { type: 'integer' }, example: 810000630 },
  { name: 'search', in: 'query', description: 'Texto libre sobre nombre y documento.', schema: { type: 'string' } },
  { name: 'estado', in: 'query', description: 'Filtra por estado.', schema: { type: 'string', enum: ['todos', 'activos', 'inactivos'], default: 'activos' } },
  { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
  { name: 'X-Request-Id', in: 'header', description: 'Correlación en los logs.', schema: { type: 'string' } },
];

const conLog = (props) => {
  const nodo = create('docs-params', props);
  const log = registrarEventos(nodo, ['docs-param-change']);
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:grid;gap:.6rem';
  wrap.append(nodo, log);
  return wrap;
};

montar('docs-params', 'Campos de parámetros. Es controlado: no guarda los valores, los emite en docs-param-change. El enum se pinta como iswc-select, no como campo libre.', [
  section('Mezcla de ubicaciones', 'Escribe en los campos para ver los eventos que emite.',
    conLog({ params, values: { itercero: '810000630', estado: 'activos' }, titulo: 'Parámetros' })),
  section('Deshabilitado', 'Durante una petición en curso, todos los campos se bloquean a la vez.',
    create('docs-params', { params: params.slice(0, 3), values: {}, disabled: true, titulo: 'En curso' })),
  section('Sin parámetros', 'No pinta nada: un título de sección vacío es ruido.',
    create('docs-params', { params: [], values: {}, titulo: 'Vacío' })),
]);
