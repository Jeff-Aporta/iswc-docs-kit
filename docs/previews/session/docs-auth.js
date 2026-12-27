import '../../../dist/cdn/js/components/docs/docs-auth.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const auth = { enabled: true, loginUrl: 'https://main-orchestrator.example/api', loginPath: '/auth/login', loginKind: 'portal', app: 'swagger' };

const conLog = (props) => {
  const nodo = create('docs-auth', props);
  const log = registrarEventos(nodo, ['docs-session-change']);
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:grid;gap:.6rem;justify-items:start';
  wrap.append(nodo, log);
  return wrap;
};

montar('docs-auth', 'Sesión JWT: chip de estado, diálogo de login y pegado de token. Pegar un JWT está al mismo nivel que iniciar sesión, no escondido.', [
  section('Sin sesión', 'Abre el diálogo: el login fallará (el host es ficticio), y así se ve cómo se presenta el error.',
    conLog({ authEnabled: true, auth, session: null })),
  section('Con sesión', 'El chip muestra el primer nombre, sin mayúsculas sostenidas de la BD.',
    conLog({ authEnabled: true, auth, session: { token: 'eyJhbGciOi...', nombre: 'JUAN CARLOS PEREZ' } })),
  section('Autenticación deshabilitada', 'No pinta nada: sin loginUrl no hay dónde iniciar sesión.',
    create('docs-auth', { authEnabled: false, auth: {}, session: null })),
]);
