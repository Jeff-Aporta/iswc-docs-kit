import '../../../dist/cdn/js/components/docs/docs-home.js';
import { create, section, montar } from '../../preview-kit.js';

const spec = {
  openapi: '3.0.3',
  info: {
    title: 'ISS PatyIA',
    version: '1.0.0',
    description: '## Bienvenido\n\nPortada del visor: `info.description` en Markdown con HTML embebido (`iswc-callout`, `iswc-flowchart`, …).',
  },
};

montar('docs-home', 'Home del visor. Se abre al entrar sin operación en la URL o al pulsar el logo.', [
  section('Con descripción', null, create('docs-home', { spec })),
  section('Sin descripción', null, create('docs-home', { spec: { info: { title: 'API mínima', version: '0.1.0' } } })),
  section('Sin info', 'Invita a elegir un endpoint.', create('docs-home', { spec: {} })),
]);
