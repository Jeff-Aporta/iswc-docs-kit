/**
 * panda-pagina.test.ts — e2e en Chromium headless (Playwright, determinista): el visor
 * respeta el modificador Panda.
 *
 * QUÉ se prueba (caja negra): con el kit por CDN (pin del repo) y el visor local, en las cuatro
 * combinaciones de tema (claro/oscuro) y Panda (sí/no), y con dos paletas:
 *   1. el armazón, el contenido y la barra lateral se pintan con el FONDO DE PÁGINA del núcleo
 *      (`--iswc-bg-page`), que con Panda se invierte respecto del tema;
 *   2. el texto de la página (el párrafo, el título, la entrada del índice y la entrada activa)
 *      contrasta 4.5:1 o más con el fondo que tiene debajo.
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
const KIT = readFileSync(join(ROOT, 'index.html'), 'utf8').match(/https:\/\/cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/is-webcomponents@[0-9a-f]{40}\/dist\/cdn/)![0];

const SHEET = [
  '# El visor de hojas',
  '',
  'Un párrafo de la hoja: tiene texto suficiente para que el contraste sea el del contenido,',
  'no el de un titular suelto.',
  '',
  '## Como se navega',
  '',
  'Otro párrafo, para que el índice de la hoja tenga una segunda entrada.',
].join('\n');

const OTHER = ['# Otra hoja', '', 'Una segunda hoja, para que el índice tenga más de una entrada.', ''].join('\n');

const PALETTES = ['delfin', 'olivino'];
const CASES = [
  { theme: 'light', panda: false },
  { theme: 'light', panda: true },
  { theme: 'dark', panda: false },
  { theme: 'dark', panda: true },
];

/** La página del visor con el tema, la paleta y Panda puestos en el `<html>`. */
function pageHtml(theme: string, palette: string, panda: boolean): string {
  return `<!doctype html>
<html lang="es" data-theme="${theme}" data-palette="${palette}"${panda ? ' data-panda' : ''}>
<head><meta charset="utf-8"><title>Panda</title>
<script type="module">
  const { iswcLoader: L } = await import('${KIT}/core/loader.min.js');
  const { DOCS_KIT_TAGS } = await import('/dist/cdn/js/kit-tags.js');
  await L.loadPageStyles(['iswc-palettes-default']);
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
 * arriba por el árbol plano, cruzando shadow roots).
 */
const MEASURE = `(() => {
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
  /* El padre en el ÁRBLO PLANO: un elemento proyectado en una ranura cuelga del <slot>,
     no de su padre en el DOM (si no, la barra lateral no se vería). */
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
  const probe = document.createElement('span');
  probe.style.cssText = 'position:fixed;left:-9999px;background-color:var(--iswc-bg-page);color:var(--iswc-text-page)';
  document.body.append(probe);
  const probeStyle = getComputedStyle(probe);
  const pageBg = toRgba(probeStyle.backgroundColor);
  const pageText = toRgba(probeStyle.color);
  probe.remove();

  const book = document.querySelector('docs-book');
  const layout = book?.shadowRoot?.querySelector('docs-layout');
  const center = layout?.shadowRoot?.querySelector('.centro');
  const sidebar = layout?.shadowRoot?.querySelector('.hueco-inicio');
  const md = book?.shadowRoot?.querySelector('iswc-md-render');
  const mdRoot = md?.shadowRoot;
  const paragraph = mdRoot?.querySelector('.prompt-md-preview p');
  const heading = mdRoot?.querySelector('.prompt-md-preview h1');
  const entry = book?.shadowRoot?.querySelector('.lista .item:not([aria-current])');
  const active = book?.shadowRoot?.querySelector('.lista .item[aria-current="page"]');
  const section = book?.shadowRoot?.querySelector('.toc .seccion');
  const colorOf = (el) => (el ? toRgba(getComputedStyle(el).color) : null);
  return {
    attrs: {
      theme: document.documentElement.getAttribute('data-theme'),
      palette: document.documentElement.getAttribute('data-palette'),
      panda: document.documentElement.hasAttribute('data-panda'),
    },
    pageBg,
    pageText,
    center: center ? effectiveBg(center) : null,
    sidebar: sidebar ? effectiveBg(sidebar) : null,
    paragraph: paragraph ? { text: colorOf(paragraph), bg: effectiveBg(paragraph) } : null,
    heading: heading ? { text: colorOf(heading), bg: effectiveBg(heading) } : null,
    entry: entry ? { text: colorOf(entry), bg: effectiveBg(entry) } : null,
    active: active ? { text: colorOf(active), bg: effectiveBg(active) } : null,
    section: section ? { text: colorOf(section), bg: effectiveBg(section) } : null,
  };
})()`;

type Rgba = [number, number, number, number];
type Reading = { text: Rgba; bg: Rgba };
type Measurement = { attrs: { theme: string | null; palette: string | null; panda: boolean }; pageBg: Rgba; pageText: Rgba; center: Rgba | null; sidebar: Rgba | null; paragraph: Reading | null; heading: Reading | null; entry: Reading | null; active: Reading | null; section: Reading | null };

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

test('el visor respeta Panda: el fondo es el de página y el texto contrasta 4.5:1', { timeout: 300_000 }, async () => {
  const browser = await chromium.launch({ headless: true });
  const before: Record<string, Rgba> = {};
  try {
    for (const palette of PALETTES) {
      for (const item of CASES) {
        const label = `${palette} ${item.theme}${item.panda ? ' panda' : ''}`;
        const page = await browser.newPage();
        await page.goto(`${BASE}/pagina.html?theme=${item.theme}&palette=${palette}&panda=${item.panda ? '1' : '0'}`);
        await page.waitForFunction(`(${MEASURE}).paragraph !== null && (${MEASURE}).entry !== null`, null, { timeout: 120_000 });
        const m = await page.evaluate(MEASURE) as Measurement;
        await page.close();

        assert.equal(m.attrs.theme, item.theme, `${label}: el tema de la página`);
        assert.equal(m.attrs.palette, palette, `${label}: la paleta de la página`);
        assert.equal(m.attrs.panda, item.panda, `${label}: el modificador Panda`);

        // El fondo de página del núcleo es el que se ve: el armazón, el contenido y el lateral.
        assert.ok(m.center, `${label}: hay zona de contenido`);
        assert.ok(m.sidebar, `${label}: hay barra lateral`);
        assert.ok(same(m.center!, m.pageBg), `${label}: el contenido se pinta con --iswc-bg-page (${m.center} vs ${m.pageBg})`);
        assert.ok(same(m.sidebar!, m.pageBg), `${label}: la barra lateral se pinta con --iswc-bg-page (${m.sidebar} vs ${m.pageBg})`);

        // El texto contrasta con el fondo que tiene debajo.
        for (const [what, reading] of [['parrafo', m.paragraph], ['titulo', m.heading], ['entrada del indice', m.entry], ['entrada activa', m.active]] as const) {
          assert.ok(reading, `${label}: se mide el ${what}`);
          const ratio = contrast(reading!.text, reading!.bg);
          assert.ok(ratio >= 4.5, `${label}: el ${what} contrasta ${ratio.toFixed(2)}:1 (mínimo 4.5:1)`);
        }
        // El índice de la hoja, si está pintado, también tiene que contrastar.
        if (m.section) {
          const ratio = contrast(m.section.text, m.section.bg);
          assert.ok(ratio >= 4.5, `${label}: la sección del índice contrasta ${ratio.toFixed(2)}:1 (mínimo 4.5:1)`);
        }

        // Con Panda la página se invierte: el fondo de página no es el del tema sin Panda.
        const key = `${palette} ${item.theme}`;
        if (item.panda) {
          const plain = before[key];
          assert.ok(plain, `${label}: hay la página sin Panda para comparar`);
          assert.ok(!same(plain!, m.pageBg), `${label}: con Panda el fondo de página se invierte`);
        } else {
          before[key] = m.pageBg;
        }
      }
    }
  } finally {
    await browser.close();
    await server.shutdown();
  }
});
