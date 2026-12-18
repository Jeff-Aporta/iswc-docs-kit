/**
 * docs-book.test.ts — el visor de hojas markdown: la búsqueda responde ya y el índice no se rehace.
 *
 * Lo que se afirma aquí es lo que no se puede afirmar mirando el código: que la primera
 * búsqueda no se traga el libro entero antes de decir nada, y que escribir no rehace el DOM.
 *
 *   B-1  La búsqueda por TÍTULO sale antes de que terminen de bajarse los cuerpos, y mientras
 *        bajan se dice cuánto se ha bajado (el índice no se queda mudo).
 *   B-2  Cuando los cuerpos llegan, los resultados se afinan: una hoja que solo encaja por su
 *        cuerpo aparece.
 *   B-3  Escribir no crea nodos: los del índice y los de los resultados se reusan.
 *   B-4  La espera de los encabezados no gira requestAnimationFrame: el índice de la hoja sale
 *        cuando el render pinta.
 *   B-5  El contrato público no se mueve: `hojas`, `actual`, `abrir()`, `enfocarBusqueda()` y el
 *        evento `docs-book-page`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
});

for (const k of [
  'window', 'document', 'HTMLElement', 'customElements', 'CustomEvent', 'Node', 'Event', 'Blob',
  'URL', 'URLSearchParams', 'MutationObserver', 'DocumentFragment', 'Element', 'HTMLButtonElement',
  'HTMLInputElement', 'HTMLAnchorElement', 'getComputedStyle', 'ShadowRoot',
]) {
  globalThis[k] = dom.window[k];
}
globalThis.location = dom.window.location;
globalThis.history = dom.window.history;

/** Las vueltas a requestAnimationFrame: el bucle a ciegas las gastaba (hasta 40 por hoja). */
let vueltasRaf = 0;
const rafReal = dom.window.requestAnimationFrame.bind(dom.window);
globalThis.requestAnimationFrame = (cb: FrameRequestCallback): number => {
  vueltasRaf++;
  return rafReal(cb);
};

/**
 * El render del núcleo: pinta los encabezados un poco después de recibir el markdown.
 *
 * Es lo que hace `iswc-md-render` (el shadow se llena asíncrono), y es lo que hace que
 * esperar por los encabezados sea esperar una mutación, no girar requestAnimationFrame.
 */
class MdRenderStub extends HTMLElement {
  static observedAttributes = ['value'];
  #valor = '';
  #sombra: ShadowRoot;
  constructor() {
    super();
    this.#sombra = this.attachShadow({ mode: 'open' });
  }
  get value(): string {
    return this.#valor;
  }
  set value(v: string) {
    this.#valor = v;
    this.setAttribute('value', String(v));
  }
  attributeChangedCallback(): void {
    setTimeout(() => {
      const h2 = document.createElement('h2');
      h2.id = 'arquitectura';
      h2.textContent = 'Arquitectura';
      const h3 = document.createElement('h3');
      h3.id = 'modulos';
      h3.textContent = 'Modulos';
      this.#sombra.replaceChildren(h2, h3);
    }, 20);
  }
}
dom.window.customElements.define('iswc-md-render', MdRenderStub);

await import('../../../dist/cdn/js/components/docs/docs-book.js');

/** Las hojas del libro de prueba: una por grupo, con su título y su cuerpo. */
const hojas = [
  {
    ruta: 'README.md',
    titulo: 'Inicio',
    // La tabla lleva un wikilink a algo que NO es una hoja del libro, con alias: su `|` no puede
    // partir la celda (antes quedaba crudo y creaba una tercera columna fantasma).
    cuerpo: '# Inicio\n\nEl punto de entrada del libro.\n\n| Doc | Uso |\n|---|---|\n| Avisos | Ver la skill [[avisos|agents/skills/avisos.md]]. |',
  },
  {
    ruta: '010-General/010-Arquitectura.md',
    titulo: 'Arquitectura',
    cuerpo: '# Arquitectura\n\nLos modulos del sistema.',
  },
  {
    ruta: '010-General/020-Datos.md',
    titulo: 'Datos',
    cuerpo: '# Datos\n\nLa arquitectura de los datos.',
  },
  {
    ruta: '020-Ops/010-Despliegue.md',
    titulo: 'Despliegue',
    cuerpo: '# Despliegue\n\nComo se publica el visor.',
  },
];

/** Los cuerpos que se hacen esperar (la búsqueda los pide en segundo plano). */
const pendientes = new Map<string, () => void>();
let cuerposColgados = false;

(globalThis as any).fetch = async (url: string | URL) => {
  const ruta = decodeURIComponent(String(url).replace(/^https?:\/\/[^/]+\//, ''));
  const hoja = hojas.find((h) => h.ruta === ruta);
  if (!hoja) return { ok: false, status: 404, text: async () => '' };
  if (cuerposColgados && ruta !== 'README.md') {
    await new Promise<void>((resolver) => pendientes.set(ruta, resolver));
  }
  return { ok: true, status: 200, text: async () => hoja.cuerpo };
};

/** Suelta los cuerpos que estaban esperando. */
const soltarCuerpos = (): void => {
  for (const resolver of [...pendientes.values()]) resolver();
  pendientes.clear();
};

const asentar = (ms = 0): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Monta el visor con la lista de hojas y devuelve el elemento y su sombra. */
function montar(): { book: any; root: ShadowRoot } {
  // Cada visor arranca sin estado: la hoja abierta vive en la URL (?s=).
  dom.window.history.replaceState(null, '', '/');
  const book = dom.window.document.createElement('docs-book') as any;
  book.setAttribute('brand', 'DER');
  book.setAttribute('main', 'README.md');
  const script = dom.window.document.createElement('script');
  script.type = 'application/json';
  script.textContent = JSON.stringify(hojas.map((h) => h.ruta));
  book.append(script);
  dom.window.document.body.append(book);
  return { book, root: book.shadowRoot as ShadowRoot };
};

/** Escribe en el buscador del visor. */
const buscar = (root: ShadowRoot, texto: string): void => {
  // El buscador es un <iswc-input> del kit (reuso estricto): su `value` y su evento `input`.
  const input = root.querySelector<HTMLElement & { value: string }>('.buscar iswc-input')!;
  input.value = texto;
  input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
};

test('B-1 — la búsqueda por título sale ya, con el progreso de los cuerpos', async () => {
  cuerposColgados = true;
  const { root } = montar();
  await asentar(10);
  buscar(root, 'arqu');
  const resultados = root.querySelectorAll('.resultado');
  assert.equal(resultados.length, 1, 'el título sale antes de que bajen los cuerpos');
  assert.match(resultados[0].textContent ?? '', /Arquitectura/);
  const resumen = root.querySelector('.resumen');
  assert.match(resumen?.textContent ?? '', /Buscando en el cuerpo de 4 hojas/);
  assert.match(resumen?.textContent ?? '', /\(\d+\/4\)/, 'el progreso dice cuántos cuerpos han bajado');
  soltarCuerpos();
  await asentar(20);
});

test('B-2 — al llegar los cuerpos, los resultados se afinan', async () => {
  cuerposColgados = true;
  const { root } = montar();
  await asentar(10);
  buscar(root, 'arqu');
  assert.equal(root.querySelectorAll('.resultado').length, 1);
  soltarCuerpos();
  await asentar(40);
  const resultados = root.querySelectorAll('.resultado');
  assert.equal(resultados.length, 2, 'la hoja que solo encaja por su cuerpo también aparece');
  assert.match(resultados[0].textContent ?? '', /Arquitectura/);
  assert.match(resultados[1].textContent ?? '', /Datos/);
});

test('B-3 — escribir no rehace el DOM: los nodos se reusan', async () => {
  cuerposColgados = false;
  const { root } = montar();
  await asentar(40);
  const lista = root.querySelector('.lista')!;
  const nodosIndice = [...lista.querySelectorAll('.item')];
  assert.equal(nodosIndice.length, 4, 'el índice se pintó entero');
  buscar(root, 'ar');
  const primero = lista.querySelector('.resultado');
  assert.ok(primero, 'la búsqueda pintó resultados');
  // Una pulsación no crea ni un nodo: se reusan los que ya hay.
  const crea = dom.window.document.createElement;
  let creadas = 0;
  dom.window.document.createElement = function (...args: any[]) {
    creadas++;
    return crea.apply(this, args);
  };
  buscar(root, 'arqu');
  dom.window.document.createElement = crea;
  assert.equal(creadas, 0, 'una pulsación no crea nodos');
  assert.equal(lista.querySelector('.resultado'), primero, 'los resultados reusan el botón');
  // Y al volver al índice, sus botones son los mismos de antes.
  buscar(root, '');
  const deVuelta = [...lista.querySelectorAll('.item')];
  assert.equal(deVuelta.length, nodosIndice.length);
  deVuelta.forEach((nodo, i) => assert.equal(nodo, nodosIndice[i], 'el índice no se rehace'));
});

test('B-4 — la espera de los encabezados no gira requestAnimationFrame', async () => {
  cuerposColgados = false;
  const { book, root } = montar();
  await asentar(40);
  vueltasRaf = 0;
  await book.abrir('010-General/010-Arquitectura.md');
  const toc = root.querySelector('.toc')!;
  assert.ok(toc.querySelector('a'), 'el índice de la hoja se pintó');
  assert.match(toc.querySelector('a')?.textContent ?? '', /Arquitectura/);
  assert.equal(vueltasRaf, 0, 'esperar los encabezados no puede ser un bucle de rAF');
});

test('B-5 — el contrato público sigue igual', async () => {
  cuerposColgados = false;
  const { book, root } = montar();
  await asentar(40);
  assert.deepEqual(book.hojas, hojas.map((h) => h.ruta));
  assert.equal(book.actual, 'README.md');
  let emitido: any = null;
  book.addEventListener('docs-book-page', (ev: any) => {
    emitido = ev.detail;
  });
  await book.abrir('010-General/010-Arquitectura.md');
  assert.deepEqual(emitido, {
    ruta: '010-General/010-Arquitectura.md',
    titulo: 'Arquitectura',
  });
  // jsdom no define <iswc-input>: se comprueba que el foco se le pide al campo del kit.
  const campo = root.querySelector<HTMLElement>('.buscar iswc-input')!;
  let enfocado = false;
  campo.focus = () => { enfocado = true; };
  book.enfocarBusqueda();
  assert.equal(enfocado, true);
});

test('W-1 — un wikilink que no es hoja queda como texto y no parte la celda de una tabla', async () => {
  const { root } = montar();
  await asentar(30);
  const md = String((root.querySelector('iswc-md-render') as any).value ?? '');
  assert.ok(!md.includes('[['), 'el wikilink quedó crudo');
  const fila = md.split('\n').find((l) => l.startsWith('| Avisos'))!;
  assert.equal(fila.split('|').length - 2, 2, 'la fila tiene más celdas que la cabecera');
  assert.match(fila, /agents\/skills\/avisos\.md/);
});
