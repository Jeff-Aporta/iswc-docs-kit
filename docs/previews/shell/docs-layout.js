import '../../../dist/cdn/js/components/docs/docs-layout.js';
import { section, montar } from '../../preview-kit.js';

const zona = (texto, fondo) => {
  const d = document.createElement('div');
  d.style.cssText = 'padding:1rem;font-size:.875rem;color:var(--iswc-text-soft);background:' + fondo;
  d.textContent = texto;
  return d;
};

const layout = document.createElement('docs-layout');
layout.style.cssText = 'display:block;height:26rem;border:1px solid var(--iswc-border);border-radius:12px;overflow:hidden';

const cab = zona('Cabecera del driver', 'transparent');
cab.slot = 'cabecera';
const izq = zona('Indice de endpoints. Arrastra el divisor para ensancharlo.', 'transparent');
izq.slot = 'inicio';
const centro = zona('Contenido: la operacion abierta, leida de arriba abajo.', 'transparent');
centro.slot = 'centro';
const der = zona('Peticion y respuesta. En pantalla estrecha este es el primero que pasa a cajon.', 'transparent');
der.slot = 'fin';
layout.append(cab, izq, centro, der);

montar('docs-layout', 'Armazon de tres zonas con dos divisores arrastrables. Los laterales quedan pegados a los bordes: el ancho lo decide quien arrastra. Al estrechar, primero pasa a cajon el panel de codigo y despues el indice — el codigo es consulta, el indice es navegacion, y sin el no se puede ni cambiar de endpoint.', [
  section('Tres zonas', 'Arrastra los divisores; el ancho elegido sobrevive a recargar (storage-key).', layout),
]);
