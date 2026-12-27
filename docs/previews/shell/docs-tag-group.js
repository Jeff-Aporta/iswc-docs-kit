import '../../../dist/cdn/js/components/docs/docs-tag-group.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const spec = { servers: [{ url: 'https://httpbin.org' }] };

const op = (method, path, summary, subgroup) => ({
  method, path, summary, operationId: `${method}_${path}`,
  responses: { 200: { description: 'OK.' } },
  ...(subgroup ? { 'x-isa-subgroup': subgroup } : {}),
});

const plano = {
  name: 'Sistema', description: 'Salud del servicio y metadatos.', meta: {}, subgroups: [],
  operations: [op('get', '/json', 'Información'), op('get', '/status/200', 'Ping')],
};

const consulta = [op('get', '/get', 'Listar terceros', 'consulta'), op('get', '/status/200', 'Obtener tercero', 'consulta')];
const mantenimiento = [op('post', '/post', 'Crear tercero', 'mantenimiento'), op('delete', '/delete', 'Eliminar tercero', 'mantenimiento')];

const conSubgrupos = {
  name: 'Terceros', description: 'Consulta y mantenimiento del maestro.', meta: {},
  operations: [...consulta, ...mantenimiento],
  subgroups: [
    { id: 'consulta', name: 'Consulta', icon: 'mdi:magnify', operations: consulta },
    { id: 'mantenimiento', name: 'Mantenimiento', icon: 'mdi:pencil-outline', operations: mantenimiento },
  ],
};

const base = { spec, serverBase: 'https://httpbin.org', authEnabled: false, docIndex: {}, opAbierta: '', opTab: 'try' };

montar('docs-tag-group', 'Un tag con sus operaciones. Si declara x-isa-subgroups se reparten en subcarpetas con su orden; si no, se listan planas.', [
  section('Con subgrupos', 'El orden lo fija el tag, no el orden de aparición en paths.', create('docs-tag-group', { ...base, group: conSubgrupos })),
  section('Lista plana', null, create('docs-tag-group', { ...base, group: plano })),
]);
