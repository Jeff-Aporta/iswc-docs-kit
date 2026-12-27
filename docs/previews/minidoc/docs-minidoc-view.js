import '../../../dist/cdn/js/components/docs/docs-minidoc-view.js';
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

montar('docs-minidoc-view', 'La operación entera como página de manual: título, barra de endpoint, autorización y parámetros agrupados por dónde viajan. Nada plegado — el driver ya filtró a una sola operación.', [
  section('Operación completa', 'Con autorización y tres parámetros de consulta, uno con enum.',
    create('docs-minidoc-view', { op, spec, grupo: 'Tareas', serverBase: 'https://api.demo.io', authEnabled: true, docMd: '' })),
  section('Con notas', 'El Markdown de la operación se pinta al final, tras los parámetros.',
    create('docs-minidoc-view', { op, spec, grupo: 'Tareas', serverBase: 'https://api.demo.io', authEnabled: false, docMd: '## Límites\n\nMáximo **100** elementos por página.' })),
  section('Sin selección', 'Invita a elegir en el índice en vez de dejar la columna en blanco.',
    create('docs-minidoc-view', { op: null, spec: null, grupo: '', serverBase: '', authEnabled: false, docMd: '' })),
]);
