import '../../../dist/cdn/js/components/docs/docs-minidoc-code.js';
import { create, section, montar } from '../../preview-kit.js';

const spec = {
  info: { title: 'Demo API', version: '1.0.0' },
  tags: [{ name: 'Tareas', description: 'Alta y consulta de tareas' }],
  paths: {},
};

const op = {
  path: '/v2/query/video_generation',
  method: 'get',
  operationId: 'listTasks',
  summary: 'List Tasks',
  description: 'Lista las tareas de los últimos 7 días con paginación. Admite filtrar por estado, id de tarea, modelo y tipo.',
  tags: ['Tareas'],
  parameters: [
    { name: 'page_num', in: 'query', required: true, description: 'Número de página, empezando en 1.', schema: { type: 'integer', default: 1 } },
    { name: 'page_size', in: 'query', description: 'Elementos por página. Máximo 100.', schema: { type: 'integer', default: 20 } },
    { name: 'status', in: 'query', description: 'Filtra por estado de la tarea.', schema: { type: 'string', enum: ['queued', 'running', 'succeeded', 'failed'] } },
  ],
  responses: {
    200: { description: 'Listado', content: { 'application/json': { example: { items: [{ id: '424635601932571', status: 'succeeded', duration: 5 }], total: 1 } } } },
    400: { description: 'Petición inválida', content: { 'application/json': { example: { error: 'page_num debe ser >= 1' } } } },
    401: { description: 'Sin autorización', content: { 'application/json': { example: { error: 'token ausente o caducado' } } } },
    429: { description: 'Demasiadas peticiones', content: { 'application/json': { example: { error: 'límite por minuto superado' } } } },
  },
};

montar('docs-minidoc-code', 'Columna derecha del driver minidoc: la petición cURL arriba y la respuesta abajo, con una pestaña por código de estado. El token nunca se incrusta en la muestra — se deja el placeholder.', [
  section('Con autorización', 'La cabecera Authorization aparece porque la operación la exige.',
    create('docs-minidoc-code', { op, spec, serverBase: 'https://api.demo.io', requiereBearer: true })),
  section('Endpoint público', 'Sin bearer, la muestra queda a la petición mínima.',
    create('docs-minidoc-code', { op, spec, serverBase: 'https://api.demo.io', requiereBearer: false })),
  section('Sin operación', 'Estado vacío: no pinta paneles en vez de pintarlos huecos.',
    create('docs-minidoc-code', { op: null, spec: null, serverBase: '', requiereBearer: false })),
]);
