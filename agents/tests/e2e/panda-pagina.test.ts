/**
 * panda-pagina.test.ts Ã¢â‚¬â€ e2e en Chromium headless (Playwright, determinista): el visor
 * respeta el modificador Panda y TODO su texto visible contrasta 4.5:1.
 *
 * QUÃƒâ€° se prueba (caja negra): con el kit por CDN (pin del repo) y el visor local, en las cuatro
 * combinaciones de tema (claro/oscuro) y Panda (sÃƒÂ­/no), y con tres paletas Ã¢â‚¬â€delfin, olivino y
 * citrino (la amarilla)Ã¢â‚¬â€:
 *   1. el armazÃƒÂ³n, el contenido y la barra lateral se pintan con el FONDO DE PÃƒÂGINA del nÃƒÂºcleo
 *      (`--iswc-bg-page`), que con Panda se invierte respecto del tema;
 *   2. el ÃƒÂ­ndice de la hoja se pinta: el render del kit puede tardar y el ÃƒÂ­ndice no puede
 *      quedarse vacÃƒÂ­o;
 *   3. TODO el texto visible de la pÃƒÂ¡gina Ã¢â‚¬â€pÃƒÂ¡rrafos, tÃƒÂ­tulos, entradas del ÃƒÂ­ndice, ENLACES,
 *      cÃƒÂ³digo y sus COMENTARIOS, listasÃ¢â‚¬â€ contrasta 4.5:1 o mÃƒÂ¡s con el fondo que tiene debajo.
 *
 * El texto que solo existe para el lector de pantalla (`.btn__sr-status` y compaÃƒÂ±ÃƒÂ­a) no se mide:
 * no se ve.
 *
 * Sin IA: las comprobaciones son de DOM y de color medido en el navegador (el canvas del propio
 * navegador convierte cualquier sintaxis de color a sRGB).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const ROOT = join(import.meta.dirname!, '..', '..', '..');
const INDEX = readFileSync(join(ROOT, 'index.html'), 'utf8');
const KIT = INDEX.match(/https:\/\/cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/is-webcomponents@[0-9a-f]{40}\/dist\/cdn/)![0];
/** Los plugins del repo (el ui-kit trae el `iswc-code`): el bloque sale del propio index.html. */
const PLUGIN = INDEX.match(/<script type="application\/json" data-iswc-plugin>([\s\S]*?)<\/script>/)![1];

/** La hoja de prueba: pÃƒÂ¡rrafo, enlace, tÃƒÂ­tulo, cÃƒÂ³digo con comentario y lista. */
const SHEET = [
  '# El visor de hojas',
  '',
  'Un pÃƒÂ¡rrafo de la hoja: tiene texto suficiente para que el contraste sea el del contenido,',
  'no el de un titular suelto. Con un [enlace al nÃƒÂºcleo](https://example.com) en medio.',
  '',
  '## Como se navega',
  '',
  'Otro pÃƒÂ¡rrafo, para que el ÃƒÂ­ndice de la hoja tenga una segunda entrada.',
  '',
  '```ts',
  '// Un comentario del cÃƒÂ³digo: tiene que contrastar con su fondo.',
  'const visor = "contenido";',
  '```',
  '',
  '- Una lista',
  '- Con dos entradas',
].join('\n');

const OTHER = ['# Otra hoja', '', 'Una segunda hoja, para que el ÃƒÂ­ndice tenga mÃƒÂ¡s de una entrada.', ''].join('\n');

/** Las paletas: dos del verde/azul y la amarilla (citrino), que es la que mÃƒÂ¡s tensa el contraste. */
const PALETTES = ['delfin', 'olivino', 'citrino'];
const CASES = [
  { theme: 'light', panda: false },
  { theme: 'light', panda: true },
  { theme: 'dark', panda: false },
  { theme: 'dark', panda: true },
];

/** La pÃƒÂ¡gina del visor con el tema, la paleta y Panda puestos en el `<html>`. */
function pageHtml(theme: string, palette: string, panda: boolean): string {
  return `<!doctype html>
<html lang="es" data-theme="${theme}" data-palette="${palette}"${panda ? ' data-panda' : ''}>
<head><meta charset="utf-8"><title>Panda</title>
<script type="application/json" data-iswc-plugin>${PLUGIN}</script>
<script type="module">
  const { iswcLoader: L } = await import('${KIT}/core/loader.min.js');
  const { DOCS_KIT_TAGS } = await import('/dist/cdn/js/kit-tags.js');
  await L.loadPageStyles(['iswc-palettes-default']);
  await L.cargarDeclarativos();
  await L.load(...DOCS_KIT_TAGS);
</script>
<script type="module" src="/dist/cdn/all.min.js"></script>
</head>
<body>
<docs-book main="hoja.md" brand="ISWC">
<script type="application/json">["hoja.md","otra.md"]</script>
<script type="text/markdown" data-ruta="hoja.md">${SHEET}</script>
<script type="text/markdown" data-ruta="otra.md">${OTHER}</script>
</docs-book>
</body></html>`;
}

const TYPES: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.html': 'text/html', '.svg': 'image/svg+xml' };
const server = Deno.serve({ port: 0, hostname: '127.0.0.1', onListen: () => {} }, (req) => {
  const { pathname, searchParams } = new URL(req.url);
  if (pathname === '/pagina.html') {
    const theme = searchParams.get('theme') ?? 'light';
    const palette = searchParams.get('palette') ?? 'delfin';
    const panda = searchParams.get('panda') === '1';
    return new Response(pageHtml(theme, palette, panda), { headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
  try {
    return new Response(readFileSync(join(ROOT, decodeURIComponent(pathname))), { headers: { 'content-type': TYPES[extname(pathname)] ?? 'application/octet-stream' } });
  } catch {
    return new Response('no encontrado', { status: 404 });
  }
});
const BASE = `http://127.0.0.1:${server.addr.port}`;

/**
 * MEDIR en el navegador: el color de cada cosa y el fondo que tiene debajo (compuesto hacia
 * arriba por el ÃƒÂ¡rbol plano, cruzando shadow roots).
 */
const MEDIR = `(() => {
  const surface = document.createElement('canvas');
  surface.width = surface.height = 1;
  const ctx = surface.getContext('2d');
  /** Un color (cualquier sintaxis) a [r, g, b, a]. */
  const toRgba = (color) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#0000';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  /* El padre en el ÃƒÂRBLO PLANO: un elemento proyectado en una ranura cuelga del <slot>,
     no de su padre en el DOM (si no, la barra lateral no se verÃƒÂ­a). */
  const parent = (el) => {
    if (el.assignedSlot) return el.assignedSlot;
    return el.parentElement ?? (el.getRootNode() instanceof ShadowRoot ? el.getRootNode().host : null);
  };
  /** El fondo efectivo: las capas del elemento hacia arriba, compuestas de abajo arriba. */
  const effectiveBg = (el) => {
    const layers = [];
    let node = el;
    while (node) {
      const cs = getComputedStyle(node);
      const c = toRgba(cs.backgroundColor);
      if (c[3] > 0) layers.push(c);
      node = parent(node);
    }
    if (!layers.length) return toRgba('#ffffff');
    let bg = layers[layers.length - 1];
    for (let i = layers.length - 2; i >= 0; i--) {
      const top = layers[i];
      const alpha = top[3] + bg[3] * (1 - top[3]);
      bg = [
        (top[0] * top[3] + bg[0] * bg[3] * (1 - top[3])) / alpha,
        (top[1] * top[3] + bg[1] * bg[3] * (1 - top[3])) / alpha,
        (top[2] * top[3] + bg[2] * bg[3] * (1 - top[3])) / alpha,
        alpha,
      ];
    }
    return bg;
  };
  /** La opacidad acumulada: un texto con el padre al 60% se ve al 60%. */
  const effectiveOpacity = (el) => {
    let opacidad = 1;
    let node = el;
    while (node) {
      opacidad *= Number(getComputedStyle(node).opacity);
      node = parent(node);
    }
    return opacidad;
  };
  /** Texto que solo existe para el lector de pantalla: no se ve, no se mide. */
  const srOnly = (el) => {
    if (el.getAttribute('aria-hidden') === 'true') return true;
    const clases = typeof el.className === 'string' ? el.className : '';
    if (/sr-only|sr-status|visualmente|visually/.test(clases)) return true;
    const cs = getComputedStyle(el);
    if (cs.clip && /^rect\\(0px, 0px, 0px, 0px\\)/.test(cs.clip)) return true;
    if (cs.clipPath && cs.clipPath.includes('inset(50%)')) return true;
    return false;
  };
  const found = [];
  const recorrer = (raiz) => {
    for (const nodo of raiz.childNodes) {
      if (nodo.nodeType !== 1) continue;
      const el = nodo;
      const cs = getComputedStyle(el);
      const visible = cs.display !== 'none' && cs.visibility !== 'hidden' && el.getClientRects().length > 0;
      const propio = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent || '').join('').trim();
      const clases = typeof el.className === 'string' ? el.className : '';
      if (propio && visible && !srOnly(el)) {
        const fondo = effectiveBg(el);
        const color = toRgba(cs.color);
        const opacidad = effectiveOpacity(el);
        /* El color EFFECTIVO del texto: el que se ve, con la opacidad de sus ancestros. */
        const alfa = opacidad * color[3];
        const efectivo = [
          (color[0] * alfa + fondo[0] * (1 - alfa)),
          (color[1] * alfa + fondo[1] * (1 - alfa)),
          (color[2] * alfa + fondo[2] * (1 - alfa)),
          1,
        ];
        const etiqueta = el.tagName.toLowerCase() + (clases ? '.' + clases.trim().split(/\\s+/).join('.') : '');
        found.push({ etiqueta, texto: propio.slice(0, 80), color: efectivo, fondo });
      }
      if (el.shadowRoot) recorrer(el.shadowRoot);
      recorrer(el);
    }
  };
  recorrer(document.body);
  return found;
})()`;

/** El armazÃƒÂ³n y el ÃƒÂ­ndice de la hoja: lo que se mira aparte de la tinta. */
const ARMADON = `(() => {
  const surface = document.createElement('canvas');
  surface.width = surface.height = 1;
  const ctx = surface.getContext('2d');
  const toRgba = (color) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#0000';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const parent = (el) => {
    if (el.assignedSlot) return el.assignedSlot;
    return el.parentElement ?? (el.getRootNode() instanceof ShadowRoot ? el.getRootNode().host : null);
  };
  const effectiveBg = (el) => {
    const layers = [];
    let node = el;
    while (node) {
      const cs = getComputedStyle(node);
      const c = toRgba(cs.backgroundColor);
      if (c[3] > 0) layers.push(c);
      node = parent(node);
    }
    if (!layers.length) return toRgba('#ffffff');
    let bg = layers[layers.length - 1];
    for (let i = layers.length - 2; i >= 0; i--) {
      const top = layers[i];
      const alpha = top[3] + bg[3] * (1 - top[3]);
      bg = [
        (top[0] * top[3] + bg[0] * bg[3] * (1 - top[3])) / alpha,
        (top[1] * top[3] + bg[1] * bg[3] * (1 - top[3])) / alpha,
        (top[2] * top[3] + bg[2] * bg[3] * (1 - top[3])) / alpha,
        alpha,
      ];
    }
    return bg;
  };
  const probe = document.createElement('span');
  probe.style.cssText = 'position:fixed;left:-9999px;background-color:var(--iswc-bg-page);color:var(--iswc-text-page)';
  document.body.append(probe);
  const probeStyle = getComputedStyle(probe);
  const pageBg = toRgba(probeStyle.backgroundColor);
  probe.remove();
  const book = document.querySelector('docs-book');
  const layout = book?.shadowRoot?.querySelector('docs-layout');
  const center = layout?.shadowRoot?.querySelector('.centro');
  const sidebar = layout?.shadowRoot?.querySelector('.hueco-inicio');
  const toc = book?.shadowRoot?.querySelector('.toc');
  const codigo = book?.shadowRoot?.querySelector('iswc-md-render')?.shadowRoot?.querySelector('iswc-code');
  /* La paleta aplica sus semillas con un bloque propio: sin ese bloque, la pagina
     mediria los colores por defecto del kit y no los de la paleta. */
  const paletaAplicada = getComputedStyle(document.documentElement).getPropertyValue('--iswc-brand-h').trim() !== '';
  return {
    attrs: {
      theme: document.documentElement.getAttribute('data-theme'),
      palette: document.documentElement.getAttribute('data-palette'),
      panda: document.documentElement.hasAttribute('data-panda'),
    },
    pageBg,
    center: center ? effectiveBg(center) : null,
    sidebar: sidebar ? effectiveBg(sidebar) : null,
    toc: toc ? toc.children.length : 0,
    hayCodigo: !!codigo,
    hayComentario: !!codigo?.shadowRoot?.querySelector('.tok-comment'),
    paletaAplicada,
  };
})()`;

type Rgba = [number, number, number, number];
type Lectura = { etiqueta: string; texto: string; color: Rgba; fondo: Rgba };
type Armazon = { attrs: { theme: string | null; palette: string | null; panda: boolean }; pageBg: Rgba; center: Rgba | null; sidebar: Rgba | null; toc: number; hayCodigo: boolean; hayComentario: boolean; paletaAplicada: boolean };

/** Luminancia relativa (WCAG). */
const luminance = ([r, g, b]: Rgba): number => {
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

/** Ratio de contraste entre dos colores (WCAG 2.x). */
const contrast = (a: Rgba, b: Rgba): number => {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

/** El mismo color, para comparar (el navegador los da con decimales). */
const same = (a: Rgba, b: Rgba): boolean => a.every((v, i) => Math.abs(v - b[i]) < 2);

test('el visor respeta Panda y todo su texto visible contrasta 4.5:1', { timeout: 900_000 }, async () => {
  const browser = await chromium.launch({ headless: true });
  const before: Record<string, Rgba> = {};
  try {
    for (const palette of PALETTES) {
      for (const item of CASES) {
        const label = `${palette} ${item.theme}${item.panda ? ' panda' : ''}`;
        const page = await browser.newPage();
        await page.goto(`${BASE}/pagina.html?theme=${item.theme}&palette=${palette}&panda=${item.panda ? '1' : '0'}`, { waitUntil: 'load' });
        // La paleta, el contenido, el ÃƒÂ­ndice de la hoja y el bloque de cÃƒÂ³digo tienen que estar pintados.
        await page.waitForFunction(
          `(${ARMADON}).paletaAplicada && (${ARMADON}).toc > 0 && (${ARMADON}).hayComentario`,
          null,
          { timeout: 180_000 },
        );
        const armazon = await page.evaluate(ARMADON) as Armazon;
        const texts = await page.evaluate(MEDIR) as Lectura[];
        await page.close();

        assert.equal(armazon.attrs.theme, item.theme, `${label}: el tema de la pÃƒÂ¡gina`);
        assert.equal(armazon.attrs.palette, palette, `${label}: la paleta de la pÃƒÂ¡gina`);
        assert.equal(armazon.attrs.panda, item.panda, `${label}: el modificador Panda`);

        // El fondo de pÃƒÂ¡gina del nÃƒÂºcleo es el que se ve: el armazÃƒÂ³n, el contenido y el lateral.
        assert.ok(armazon.center, `${label}: hay zona de contenido`);
        assert.ok(armazon.sidebar, `${label}: hay barra lateral`);
        assert.ok(same(armazon.center!, armazon.pageBg), `${label}: el contenido se pinta con --iswc-bg-page (${armazon.center} vs ${armazon.pageBg})`);
        assert.ok(same(armazon.sidebar!, armazon.pageBg), `${label}: la barra lateral se pinta con --iswc-bg-page (${armazon.sidebar} vs ${armazon.pageBg})`);

        // El ÃƒÂ­ndice de la hoja se pinta: el render del kit puede tardar, pero el ÃƒÂ­ndice no se queda vacÃƒÂ­o.
        assert.ok(armazon.toc > 0, `${label}: el ÃƒÂ­ndice de la hoja se pintÃƒÂ³`);
        assert.ok(armazon.paletaAplicada, `${label}: la paleta estÃƒÂ¡ aplicada (sin su bloque se miden los colores por defecto)`);

        // TODO texto visible contrasta 4.5:1 con el fondo que tiene debajo.
        assert.ok(texts.length > 0, `${label}: hay texto visible que medir`);
        const failed: string[] = [];
        for (const lectura of texts) {
          const ratio = contrast(lectura.color, lectura.fondo);
          if (ratio < 4.5) {
            failed.push(`${lectura.etiqueta} "${lectura.texto}" contrasta ${ratio.toFixed(2)}:1 (color ${lectura.color.map((v) => Math.round(v)).join(',')} sobre ${lectura.fondo.map((v) => Math.round(v)).join(',')})`);
          }
        }
        assert.deepEqual(failed, [], `${label}: textos que no llegan a 4.5:1\n  ${failed.join('\n  ')}`);

        // Con Panda la pÃƒÂ¡gina se invierte: el fondo de pÃƒÂ¡gina no es el del tema sin Panda.
        const key = `${palette} ${item.theme}`;
        if (item.panda) {
          const plain = before[key];
          assert.ok(plain, `${label}: hay la pÃƒÂ¡gina sin Panda para comparar`);
          assert.ok(!same(plain!, armazon.pageBg), `${label}: con Panda el fondo de pÃƒÂ¡gina se invierte`);
        } else {
          before[key] = armazon.pageBg;
        }
      }
    }
  } finally {
    await browser.close();
    await server.shutdown();
  }
});
