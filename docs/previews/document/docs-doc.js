import '../../../dist/cdn/js/components/docs/docs-doc.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const md = [
  '# Consulta de terceros',
  '',
  'Devuelve la página solicitada del maestro. El orden por defecto es',
  'alfabético por \`nombre\`.',
  '',
  '## Parámetros relevantes',
  '',
  '| Campo | Significado |',
  '|---|---|',
  '| \`search\` | Texto libre sobre nombre y documento |',
  '| \`limit\` | Máximo de filas (tope del servidor: 500) |',
  '',
  '> Un \`limit\` mayor que el tope **no** da error: se recorta en silencio.',
  '',
  '- Primer punto de una lista',
  '- Segundo punto con [un enlace](https://contapyme.com)',
  '- Tercero con ~~algo tachado~~ y *cursiva*',
  '',
  '\`\`\`json',
  '{ "search": "insoft", "limit": 50 }',
  '\`\`\`',
].join('\n');

montar('docs-doc', 'Prosa Markdown: encabezados, tablas GFM, listas, cita, código cercado e inline. Todo se escapa antes de componer.', [
  section('Documento completo', null, create('docs-doc', { markdown: md })),
  section('Sin documentación', 'El estado vacío es un iswc-callout, no un párrafo suelto.', create('docs-doc', { markdown: '' })),
  section('Markdown hostil', 'El HTML del origen se pinta como texto, no se ejecuta.',
    create('docs-doc', { markdown: 'Una descripción con <script>alert(1)</script> dentro.' })),
]);
