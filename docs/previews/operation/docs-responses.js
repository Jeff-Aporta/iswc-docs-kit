import '../../../dist/cdn/js/components/docs/docs-responses.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const responses = {
  200: { description: 'Página de resultados.', content: { 'application/json': { example: { encabezado: { resultado: true }, datos: [], total: 0 } } } },
  201: { description: 'Creado.' },
  400: { description: 'Parámetros inválidos.', content: { 'application/json': { example: { error: 'limit debe ser un entero' } } } },
  401: { description: 'Falta el JWT.' },
  404: { description: 'No existe.' },
  500: { description: 'Error interno.', content: { 'application/json': { schema: { type: 'object', properties: { error: { type: 'string' } } } } } },
};

montar('docs-responses', 'Respuestas declaradas en la spec (documentación, no resultado). 401 y 403 se separan del resto de 4xx porque significan otra cosa para quien prueba.', [
  section('Toda la escala de tonos', 'Despliega cada código para ver su ejemplo o su schema.',
    create('docs-responses', { responses })),
  section('Sin respuestas declaradas', null, create('docs-responses', { responses: {} })),
]);
