import '../../../dist/cdn/js/components/docs/docs-info.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const spec = {
  openapi: '3.0.3',
  info: {
    title: 'API de ejemplo · ContaPyme',
    version: '1.4.0',
    description: 'Documento de muestra.\n\n## Alcance\n\nCubre terceros y sistema.\n\n> Los servidores apuntan a httpbin, así que Ejecutar funciona de verdad.',
  },
};

montar('docs-info', 'Cabecera del documento. La descripción va colapsada: arriba del todo importa saber qué API es y qué versión, no leer su manual.', [
  section('Con descripción', null, create('docs-info', { spec })),
  section('Solo título', null, create('docs-info', { spec: { info: { title: 'API mínima' } } })),
  section('Sin info', 'No pinta nada en vez de una cabecera vacía.', create('docs-info', { spec: {} })),
]);
