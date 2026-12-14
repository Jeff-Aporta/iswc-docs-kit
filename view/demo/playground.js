/**
 * playground.js — el motor del playground de `view/demo/`.
 *
 * Lee `view/demo/manifest.json` (el catálogo `iswc-preview/v1`: una entrada por tag) y monta una
 * ficha por componente, con sus secciones y sus bloques. Los bloques `demo` se pintan de verdad:
 * se crea el elemento que declara el markup y se le asignan las `props` de la ficha.
 *
 * Las VISTAS también se presentan aquí: cada vista del registro (`VIEW_TAGS`) sale con su ficha y
 * con su página aislada (`view/demo/<vista>/index.html`), montada en un `iframe` para que se vea entera.
 *
 * Sin framework y sin `eval`: solo DOM y `fetch`.
 */

/** Une el origen del manifest con la ruta de la ficha. */
const rutaFicha = (file) => new URL(file, new URL('manifest.json', location.href)).href;

/** Texto de un bloque `TextLike` (string o array de líneas). */
const texto = (valor) => (Array.isArray(valor) ? valor.join('\n') : String(valor ?? ''));

/**
 * Crea el elemento que declara el markup de un bloque `demo` y le asigna sus props.
 *
 * El markup se parsea en una `<template>` solo para LEER tag y atributos: los elementos
 * que salen de una plantilla no se actualizan (nacen en un documento sin registro de
 * custom elements), así que el nodo real se crea con `document.createElement`, que sí
 * queda registrado y hace upgrade.
 */
function elementoDemo(html, props) {
  const plantilla = document.createElement('template');
  plantilla.innerHTML = texto(html).trim();
  const declarado = plantilla.content.firstElementChild;
  if (!declarado) return null;

  const nodo = document.createElement(declarado.tagName.toLowerCase());
  for (const atributo of declarado.attributes) nodo.setAttribute(atributo.name, atributo.value);
  for (const hijo of declarado.childNodes) nodo.append(hijo.cloneNode(true));

  if (props && typeof props === 'object') {
    // `props` se asigna por propiedad, nunca por atributo: los payloads del visor llevan objetos.
    // Los `docs-*` leen de `this.props` (el setter repinta), así que el objeto va entero.
    nodo.props = { ...props };
  }
  return nodo;
}

/** Pinta un bloque de la ficha. Devuelve el nodo ya en el DOM. */
function pintarBloque(bloque) {
  switch (bloque.kind) {
    case 'demo': {
      const caja = document.createElement('div');
      caja.className = 'pg-demo';
      const nodo = elementoDemo(bloque.html, bloque.props);
      if (nodo) caja.append(nodo);
      if (bloque.heading) {
        const h = document.createElement('h4');
        h.className = 'pg-demo__titulo';
        h.textContent = bloque.heading;
        caja.prepend(h);
      }
      return caja;
    }
    case 'callout': {
      const caja = document.createElement('aside');
      caja.className = 'pg-callout';
      caja.innerHTML = texto(bloque.html);
      return caja;
    }
    case 'lede': {
      const p = document.createElement('p');
      p.className = 'pg-lede';
      p.innerHTML = texto(bloque.html);
      return p;
    }
    case 'html': {
      const div = document.createElement('div');
      div.className = 'pg-html';
      div.innerHTML = texto(bloque.html);
      return div;
    }
    case 'code': {
      const pre = document.createElement('pre');
      pre.className = 'pg-code';
      const code = document.createElement('code');
      code.textContent = texto(bloque.code);
      pre.append(code);
      return pre;
    }
    case 'table': {
      const tabla = document.createElement('table');
      tabla.className = 'pg-tabla';
      const thead = document.createElement('thead');
      const trh = document.createElement('tr');
      for (const col of bloque.columns ?? []) {
        const th = document.createElement('th');
        th.textContent = col;
        trh.append(th);
      }
      thead.append(trh);
      const tbody = document.createElement('tbody');
      for (const fila of bloque.rows ?? []) {
        const tr = document.createElement('tr');
        for (const celda of fila) {
          const td = document.createElement('td');
          if (typeof celda === 'string') td.textContent = celda;
          else {
            const det = document.createElement('details');
            const sum = document.createElement('summary');
            sum.textContent = celda.summary ?? 'Ejemplo';
            const pre = document.createElement('pre');
            const code = document.createElement('code');
            code.textContent = celda.code;
            pre.append(code);
            det.append(sum, pre);
            td.append(det);
          }
          tr.append(td);
        }
        tbody.append(tr);
      }
      tabla.append(thead, tbody);
      return tabla;
    }
    default:
      return document.createComment(`bloque desconocido: ${bloque.kind}`);
  }
}

/** Una ficha completa: encabezado, descripción y secciones. */
function pintarFicha(ficha) {
  const art = document.createElement('article');
  art.className = 'pg-ficha';
  art.id = `ficha-${ficha.tag}`;
  art.dataset.tag = ficha.tag;
  art.dataset.categoria = ficha.category ?? '';

  const h = document.createElement('h3');
  h.className = 'pg-ficha__titulo';
  h.textContent = ficha.title ?? ficha.tag;
  const code = document.createElement('code');
  code.className = 'pg-ficha__tag';
  code.textContent = `<${ficha.tag}>`;
  h.append(code);
  art.append(h);

  if (ficha.description) {
    const p = document.createElement('p');
    p.className = 'pg-ficha__desc';
    p.textContent = ficha.description;
    art.append(p);
  }

  for (const seccion of ficha.sections ?? []) {
    const sec = document.createElement('section');
    sec.className = 'pg-seccion';
    if (seccion.id) sec.id = `sec-${ficha.tag}-${seccion.id}`;
    const h2 = document.createElement('h4');
    h2.className = 'pg-seccion__titulo';
    h2.textContent = seccion.title ?? '';
    sec.append(h2);
    if (seccion.lede) {
      const p = document.createElement('p');
      p.className = 'pg-lede';
      p.innerHTML = seccion.lede;
      sec.append(p);
    }
    for (const bloque of seccion.blocks ?? []) sec.append(pintarBloque(bloque));
    art.append(sec);
  }
  return art;
}

/** Una vista: su ficha (los tags que declara) y su página aislada, montada. */
function pintarVista(vista, tags) {
  const art = document.createElement('article');
  art.className = 'pg-ficha pg-ficha--vista';
  art.id = `vista-${vista}`;

  const h = document.createElement('h3');
  h.className = 'pg-ficha__titulo';
  h.textContent = `Vista ${vista}`;
  const code = document.createElement('code');
  code.className = 'pg-ficha__tag';
  code.textContent = tags.join(' ');
  h.append(code);
  art.append(h);

  const p = document.createElement('p');
  p.className = 'pg-ficha__desc';
  p.innerHTML = `La vista vive en <code>view/${vista}/</code> y su página de playground en ` +
    `<a href="${vista}/index.html"><code>view/demo/${vista}/index.html</code></a>.`;
  art.append(p);

  const marco = document.createElement('iframe');
  marco.className = 'pg-marco';
  marco.src = `${vista}/index.html`;
  marco.title = `Vista ${vista}`;
  marco.loading = 'lazy';
  art.append(marco);
  return art;
}

/** Agrupa por categoría, en el orden en que aparecen las categorías en el catálogo. */
const categorias = (entradas) => {
  const grupos = new Map();
  for (const entrada of entradas) {
    const clave = entrada.category ?? '';
    grupos.set(clave, [...(grupos.get(clave) ?? []), entrada]);
  }
  return [...grupos.entries()];
};

/** Arranque: catálogo → fichas → tarjetas. */
async function montar() {
  const raiz = document.querySelector('#pg-raiz');
  if (!raiz) return;

  const catalogo = await fetch(new URL('manifest.json', location.href)).then((r) => r.json());
  const { VIEW_TAGS } = await import('../../dist/cdn/js/kit-tags.js');

  const fichas = await Promise.all(
    catalogo.map(async (entrada) => {
      const ficha = await fetch(rutaFicha(entrada.file)).then((r) => r.json());
      return { ...ficha, category: ficha.category ?? '' };
    }),
  );

  const nav = document.querySelector('#pg-nav');
  const buscador = document.querySelector('#pg-buscar');

  const seccion = (titulo, id) => {
    const sec = document.createElement('section');
    sec.className = 'pg-grupo';
    if (id) sec.id = id;
    const h = document.createElement('h2');
    h.textContent = titulo;
    sec.append(h);
    return sec;
  };

  for (const [categoria, lista] of categorias(fichas)) {
    const sec = seccion(categoria || 'otros', `cat-${categoria || 'otros'}`);
    for (const ficha of lista) sec.append(pintarFicha(ficha));
    raiz.append(sec);
    if (nav) {
      const enlace = document.createElement('a');
      enlace.href = `#cat-${categoria || 'otros'}`;
      enlace.textContent = categoria || 'otros';
      nav.append(enlace);
    }
  }

  // Las vistas: su ficha y su página.
  const secVistas = seccion('Vistas (página completa)', 'vistas');
  for (const [vista, tags] of Object.entries(VIEW_TAGS)) {
    secVistas.append(pintarVista(vista, tags));
  }
  raiz.append(secVistas);

  // El buscador filtra por tag, título y descripción.
  const filtrar = () => {
    const q = (buscador instanceof HTMLInputElement ? buscador.value : '').trim().toLowerCase();
    for (const ficha of raiz.querySelectorAll('.pg-ficha')) {
      const texto = (ficha.textContent ?? '').toLowerCase();
      ficha.hidden = q !== '' && !texto.includes(q);
    }
  };
  if (buscador) buscador.addEventListener('input', filtrar);

  // `?s=` selecciona una ficha (el patrón de la galería del kit).
  const sel = new URLSearchParams(location.search).get('s');
  if (sel) {
    const destino = raiz.querySelector(`#ficha-${CSS.escape(sel)}`);
    if (destino) destino.scrollIntoView({ block: 'start' });
  }

  document.documentElement.setAttribute('data-app-ready', '');
}

await montar();
