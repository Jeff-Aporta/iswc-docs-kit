import '../../../dist/cdn/js/components/docs/docs-try.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const spec = { servers: [{ url: 'https://httpbin.org' }], components: { securitySchemes: { Bearer: { type: 'http', scheme: 'bearer' } } } };

const opGet = {
  path: '/get', method: 'get', operationId: 'listar', summary: 'Listar',
  parameters: [
    { name: 'search', in: 'query', description: 'Texto libre.', schema: { type: 'string' }, example: 'insoft' },
    { name: 'limit', in: 'query', schema: { type: 'integer', default: 25 } },
  ],
};

const opPost = {
  path: '/post', method: 'post', operationId: 'crear', summary: 'Crear',
  requestBody: { required: true, content: { 'application/json': { example: { nombre: 'InSoft S.A.S.' } } } },
};

const opDelete = {
  path: '/delete', method: 'delete', operationId: 'eliminar', summary: 'Eliminar',
  security: [{ Bearer: [] }],
};

montar('docs-try', 'Arma la petición, la ejecuta y enseña la respuesta. Es el único componente que no repinta entero en cada cambio: escribir en un parámetro le quitaría el foco al campo.', [
  section('GET contra httpbin', 'Pulsa Ejecutar: la petición sale de verdad.',
    create('docs-try', { op: opGet, spec, serverBase: 'https://httpbin.org', authEnabled: false })),
  section('POST con cuerpo', 'Los métodos que escriben piden confirmación antes de dispararse.',
    create('docs-try', { op: opPost, spec, serverBase: 'https://httpbin.org', authEnabled: false })),
  section('DELETE que exige JWT', 'Sin sesión emite docs-need-login en vez de lanzar una petición condenada a 401.',
    (() => {
      const nodo = create('docs-try', { op: opDelete, spec, serverBase: 'https://httpbin.org', authEnabled: true });
      const log = registrarEventos(nodo, ['docs-need-login']);
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:grid;gap:.6rem';
      wrap.append(nodo, log);
      return wrap;
    })()),
]);
