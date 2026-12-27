import '../../../dist/cdn/js/components/docs/docs-operation.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const spec = { servers: [{ url: 'https://httpbin.org' }], components: { securitySchemes: { Bearer: { type: 'http', scheme: 'bearer' } } } };

const base = {
  spec, serverBase: 'https://httpbin.org', authEnabled: true, tab: 'try',
  docMd: '## Notas\n\nEste endpoint pagina de 50 en 50.\n\n- El tope del servidor es 500.\n- Un \`limit\` mayor se recorta en silencio.',
};

const op = (over) => ({
  path: '/get', method: 'get', operationId: 'listar', summary: 'Listar terceros',
  description: 'Devuelve la página solicitada del maestro de terceros.',
  parameters: [{ name: 'search', in: 'query', schema: { type: 'string' } }],
  responses: { 200: { description: 'OK.' }, 400: { description: 'Parámetros inválidos.' } },
  ...over,
});

const conLog = (props) => {
  const nodo = create('docs-operation', props);
  const log = registrarEventos(nodo, ['docs-op-toggle', 'docs-op-tab', 'docs-need-login']);
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:grid;gap:.6rem';
  wrap.append(nodo, log);
  return wrap;
};

montar('docs-operation', 'Tarjeta desplegable de una operación. El contenido se monta al abrir, no al pintar la lista: doscientos endpoints crearían doscientos docs-try antes de que nadie mire ninguno.', [
  section('Cerrada', 'Franja izquierda por método, chip, ruta y resumen.', conLog({ ...base, op: op({}), abierto: false })),
  section('Abierta', 'Las tres pestañas: Probar, Respuestas y Doc.', conLog({ ...base, op: op({}), abierto: true })),
  section('Requiere sesión', 'El candado avisa antes de abrir, no al fallar.',
    conLog({ ...base, op: op({ method: 'delete', path: '/delete', operationId: 'borrar', summary: 'Eliminar tercero', security: [{ Bearer: [] }] }), abierto: false })),
  section('Obsoleta', null, conLog({ ...base, op: op({ deprecated: true, operationId: 'viejo', summary: 'Endpoint antiguo' }), abierto: false })),
]);
