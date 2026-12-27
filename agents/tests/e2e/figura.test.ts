/**
 * figura.test.ts — e2e en Chromium headless: un bloque ```iswc-figura de una hoja se pinta como
 * imagen SVG perezosa con tamaño reservado y una barra con tres enlaces que abren en pestaña nueva.
 *
 * QUÉ se prueba (caja negra): en la página con <docs-book> y una hoja embebida, la figura trae un <img>
 * lazy con ancho y alto, y los enlaces SVG, PNG e Interactivo llevan target=_blank, rel=noopener y
 * la URL correcta; un bloque con tipo desconocido muestra un aviso legible y ninguna imagen.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const ROOT = join(import.meta.dirname!, '..', '..', '..');
const KIT = readFileSync(join(ROOT, 'src', 'js', 'page-boot.ts'), 'utf8').match(/https:\/\/cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/is-webcomponents@[0-9a-f]{40}\/dist\/cdn/)![0];
const CARPETA = '/agents/tests/fixtures/figura';

const HOJA = [
  '# Figuras',
  '',
  '```iswc-figura',
  '{ "tipo": "iswc-flowchart", "src": "diagrama.json", "alt": "Flujo de prueba", "ancho": 96, "alto": 54 }',
  '```',
  '',
  '```iswc-figura',
  '{ "tipo": "iswc-nada", "src": "diagrama.json", "alt": "x" }',
  '```',
  '',
  '---',
  '```iswc-figura',
  '{ "tipo": "iswc-flowchart", "src": "diagrama.json", "alt": "Uno", "tab": "Enriquecido", "ancho": 96, "alto": 54 }',
  '```',
  '',
  '```iswc-figura',
  '{ "tipo": "iswc-er", "src": "diagrama.json", "alt": "Dos", "tab": "Entidades", "ancho": 96, "alto": 54 }',
  '```',
  '---',
].join('\n');

const pagina = `<!doctype html>
<html lang="es" data-theme="dark" data-palette="contapyme">
<head><meta charset="utf-8"><title>Figuras</title>
<script type="module">
  const { iswcLoader: L } = await import('${KIT}/core/loader.min.js');
  const { DOCS_KIT_TAGS } = await import('/dist/cdn/js/kit-tags.js');
  await L.loadPageStyles(['iswc-palettes-default']);
  await L.load(...DOCS_KIT_TAGS);
</script>
<script type="module" src="/dist/cdn/all.min.js"></script>
</head>
<body>
<docs-book main="hoja.md">
<script type="text/markdown" data-ruta="hoja.md">${HOJA}</script>
</docs-book>
</body></html>`;

const TIPOS: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png' };
const servidor = Deno.serve({ port: 0, hostname: '127.0.0.1', onListen: () => {} }, (req) => {
  const { pathname } = new URL(req.url);
  if (pathname === `${CARPETA}/pagina.html`) return new Response(pagina, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  try {
    return new Response(readFileSync(join(ROOT, decodeURIComponent(pathname))), { headers: { 'content-type': TIPOS[extname(pathname)] ?? 'application/octet-stream' } });
  } catch {
    return new Response('no encontrado', { status: 404 });
  }
});
const BASE = `http://127.0.0.1:${servidor.addr.port}`;

const LEER = `(() => {
  const hallar = (n, sel, salida) => {
    for (const e of n.querySelectorAll(sel)) salida.push(e);
    for (const e of n.querySelectorAll('*')) if (e.shadowRoot) hallar(e.shadowRoot, sel, salida);
    return salida;
  };
  const figuras = hallar(document, 'figure.iswc-figura', []).map((f) => {
    const img = f.querySelector('img');
    return {
      img: img ? { src: img.getAttribute('src'), loading: img.loading, decoding: img.decoding, width: img.getAttribute('width'), height: img.getAttribute('height'), alt: img.alt } : null,
      enlaces: [...f.querySelectorAll('a')].map((a) => ({ texto: a.textContent, href: a.href, target: a.target, rel: a.rel, nombre: a.getAttribute('aria-label') })),
    };
  });
  const pestanas = hallar(document, 'iswc-tab-group .md-tabs, iswc-tab', []).map((t) => t.textContent);
  const avisos = hallar(document, '.iswc-figura--error', []).map((p) => p.textContent);
  return { figuras, avisos, pestanas };
})()`;

test('iswc-figura: img perezosa con tamaño y tres enlaces en pestaña nueva', { timeout: 120_000 }, async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${BASE}${CARPETA}/pagina.html`);
    await page.waitForFunction(`(${LEER}).figuras.length > 0`, null, { timeout: 90_000 });
    const r = await page.evaluate(LEER) as { figuras: Array<{ img: Record<string, string> | null; enlaces: Array<Record<string, string>> }>; avisos: string[]; pestanas: string[] };
    assert.equal(r.figuras.length, 3, 'el bloque válido y las dos figuras de las pestañas pintan figura');
    const f = r.figuras[0]!;
    assert.deepEqual(f.img, { src: 'diagrama.svg', loading: 'lazy', decoding: 'async', width: '96', height: '54', alt: 'Flujo de prueba' });
    assert.deepEqual(f.enlaces.map((a) => a.texto), ['SVG', 'PNG', 'Interactivo']);
    for (const a of f.enlaces) {
      assert.equal(a.target, '_blank');
      assert.match(a.rel!, /noopener/);
      assert.ok(a.nombre, 'cada enlace con nombre accesible');
    }
    assert.equal(f.enlaces[0]!.href, `${BASE}${CARPETA}/diagrama.svg`);
    assert.equal(f.enlaces[1]!.href, `${BASE}${CARPETA}/diagrama.png`);
    const visor = new URL(f.enlaces[2]!.href!);
    assert.equal(visor.origin + visor.pathname, 'https://jeff-aporta.github.io/iswc-data-kit/dist/cdn/view/demo/estudio/view.html');
    assert.equal(visor.searchParams.get('kind'), 'flowchart');
    assert.equal(visor.searchParams.get('src'), `${BASE}${CARPETA}/diagrama.json`);
    assert.deepEqual(r.pestanas.filter(Boolean), ['Enriquecido', 'Entidades'], 'las pestañas conservan su etiqueta');
    assert.equal(r.avisos.length, 1, 'el tipo desconocido avisa y no monta imagen');
    assert.match(r.avisos[0]!, /tipo desconocido/);
  } finally {
    await browser.close();
    await servidor.shutdown();
  }
});
