import '../../../dist/cdn/js/components/docs/docs-doc-actions.js';
import { create, section, montar } from '../../preview-kit.js';

const spec = {
  openapi: '3.0.3',
  info: { title: 'API de ejemplo', version: '1.4.0' },
  servers: [{ url: 'https://httpbin.org' }],
  tags: [{ name: 'Terceros' }],
  paths: {
    '/get': { get: { tags: ['Terceros'], summary: 'Listar', responses: { 200: { description: 'OK.' } } } },
  },
};

const conSpec = create('docs-doc-actions', { spec, config: { ns: 'ISA', brand: { title: 'ISWC Docs' } } });
conSpec.addEventListener('docs-doc-reload', () => {
  document.querySelector('iswc-toast')?.toast?.({ message: 'docs-doc-reload', variant: 'brand' })
    ?? console.log('docs-doc-reload');
});

montar('docs-doc-actions', 'Descarga y recarga juntas en <iswc-button-group pill>.', [
  section('Con documento', 'Pastilla: menú de descarga + icono de actualizar.', conSpec),
  section('Sin spec', 'Solo el botón de recarga (sin menú de descarga).',
    create('docs-doc-actions', { spec: null, config: {} })),
]);
