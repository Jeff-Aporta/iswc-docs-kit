import '../../../dist/cdn/js/components/docs/docs-nav.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const spec = { info: { title: 'API de ejemplo', version: '1.4.0' }, paths: {} };

const tabs = [
  { id: 'publica', label: 'Pública', icon: 'mdi:earth' },
  { id: 'interna', label: 'Interna', icon: 'mdi:shield-lock-outline' },
  { id: 'admin', label: 'Administración', icon: 'mdi:cog-outline', requiresSession: true },
];

const conLog = (props) => {
  const nodo = create('docs-nav', props);
  const log = registrarEventos(nodo, ['docs-nav-tab', 'docs-search', 'docs-session-change']);
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:grid;gap:.6rem';
  wrap.append(nodo, log);
  return wrap;
};

montar('docs-nav', 'Barra superior: marca, secciones, búsqueda y acciones. La búsqueda emite en cada tecla sin debounce: filtrar es una operación en memoria y retrasarla se nota como lentitud.', [
  section('Con secciones', 'Escribe en la búsqueda y cambia de sección para ver los eventos.',
    conLog({ brand: { title: 'ISWC Docs', subtitle: 'Visor de documentación', icon: 'mdi:api' }, tabs, activeTab: 'publica', query: '', spec, config: {}, authEnabled: true, auth: { enabled: true, loginUrl: 'https://ejemplo/api' }, session: null })),
  section('Sin secciones', 'Con una sola pestaña la barra de secciones no se pinta.',
    conLog({ brand: { title: 'API mínima', icon: 'mdi:api' }, tabs: [], activeTab: '', query: '', spec, config: {}, authEnabled: false, auth: {}, session: null })),
]);
