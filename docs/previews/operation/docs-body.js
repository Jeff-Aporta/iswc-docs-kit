import '../../../dist/cdn/js/components/docs/docs-body.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const op = {
  path: '/tercero', method: 'post', operationId: 'crearTercero',
  requestBody: {
    required: true,
    content: {
      'application/json': {
        schema: { type: 'object', properties: { itercero: { type: 'integer' }, nombre: { type: 'string' } } },
        examples: {
          juridica: { summary: 'Persona jurídica', value: { itercero: 810000630, nombre: 'InSoft S.A.S.', tipo: 'juridica' } },
          natural: { summary: 'Persona natural', value: { itercero: 1020304050, nombre: 'Ana Ríos', tipo: 'natural' } },
        },
      },
    },
  },
};

const conLog = (props) => {
  const nodo = create('docs-body', props);
  const log = registrarEventos(nodo, ['docs-body-change']);
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:grid;gap:.6rem';
  wrap.append(nodo, log);
  return wrap;
};

montar('docs-body', 'Editor del cuerpo JSON. La validación es en vivo pero no bloquea: a veces se quiere ver justo qué contesta la API ante un cuerpo mal formado.', [
  section('Con ejemplos con nombre', 'Los botones cargan cada ejemplo declarado en la spec.',
    conLog({ op, value: JSON.stringify({ itercero: 810000630, nombre: 'InSoft S.A.S.' }, null, 2) })),
  section('JSON inválido', 'El error se muestra bajo el campo; el botón Ejecutar de docs-try sí se deshabilita.',
    create('docs-body', { op, value: '{ "nombre": "sin cerrar' })),
]);
