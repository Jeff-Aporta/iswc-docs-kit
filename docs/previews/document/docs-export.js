import '../../../dist/cdn/js/components/docs/docs-export.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const spec = {
  openapi: '3.0.3',
  info: { title: 'API de ejemplo', version: '1.4.0' },
  servers: [{ url: 'https://httpbin.org' }],
  tags: [{ name: 'Terceros' }],
  paths: {
    '/get': { get: { tags: ['Terceros'], summary: 'Listar', parameters: [{ name: 'search', in: 'query', schema: { type: 'string' } }], responses: { 200: { description: 'OK.' } } } },
    '/post': { post: { tags: ['Terceros'], summary: 'Crear', requestBody: { content: { 'application/json': { example: { nombre: 'InSoft' } } } }, responses: { 201: { description: 'Creado.' } } } },
  },
};

montar('docs-export', 'Descargas del documento. Todo se genera en el navegador: no hay endpoint de exportación, y una descarga que dependiera del host dejaría de funcionar al abrir el HTML suelto.', [
  section('Tres formatos', 'Las descargas son reales: documento JSON, colección Postman v2.1 y documento IS.',
    create('docs-export', { spec, config: { ns: 'ISA', brand: { title: 'ISWC Docs' } } })),
  section('Sin spec', 'No pinta nada mientras el documento no ha cargado.', create('docs-export', { spec: null, config: {} })),
]);
