/**
 * demo-playground.test.ts — e2e en Chromium headless (Playwright, determinista) del PLAYGROUND de la LIB
 * (`view/demo/`): el demo de un componente docs-* se abre, no se queda en blanco y cumple lo que el autor pidió
 * de todos los demos (fase 6, bloque B).
 *
 *   W-PG-01  el demo de docs-method se abre y se monta sin errores de página
 *   W-PG-02  el título de la primera sección es el tag, `<docs-method>`
 *   W-PG-03  el demo trae un formulario de props editable
 *   W-PG-04  el bloque SKILL enlaza el md REAL del componente y lo abre en una pestaña nueva
 *   W-PG-05  el ojito abre un modal con el md formateado y no se ve gris
 *
 * El repo se sirve en un puerto libre; el kit llega por CDN en su SHA pineado. Sin IA: las comprobaciones son de DOM.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const ROOT = join(import.meta.dirname!, '..', '..', '..');
const TAG = 'docs-method';
// El md REAL del componente: se busca por nombre de fichero, no por carpeta (el md viaja con el
// componente a la carpeta de su dominio y la carpeta cambia; lo que se comprueba es el QUÉ:
// el bloque SKILL enlaza el md del componente y lo abre en una pestana nueva).
const MD = 'docs-method.md';
const TIPOS: Record<string, string> = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.html': 'text/html', '.md': 'text/markdown', '.svg': 'image/svg+xml' };

const servidor = Deno.serve({ port: 0, hostname: '127.0.0.1', onListen: () => {} }, (req) => {
  let { pathname } = new URL(req.url);
  if (pathname.endsWith('/')) pathname += 'index.html';
  try {
    return new Response(readFileSync(join(ROOT, decodeURIComponent(pathname))), { headers: { 'content-type': TIPOS[extname(pathname)] ?? 'application/octet-stream' } });
  } catch {
    return new Response('no encontrado', { status: 404 });
  }
});
const base = `http://127.0.0.1:${(servidor.addr as Deno.NetAddr).port}`;
const navegador = await chromium.launch({ headless: true });
const pagina = await (await navegador.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errores: string[] = [];
pagina.on('pageerror', (e) => errores.push(e.message));
await pagina.goto(`${base}/view/demo/`, { waitUntil: 'load' });
await pagina.waitForSelector(`[data-tag="${TAG}"]`, { timeout: 40_000 });
await pagina.click(`[data-tag="${TAG}"]`);
await pagina.waitForFunction(() => document.querySelectorAll('iswc-preview-component iswc-demo-section').length > 0, null, { timeout: 40_000 });
await pagina.waitForFunction(() => !!document.querySelector('iswc-preview-component iswc-cdn-snippet'), null, { timeout: 40_000 });

test('W-PG-01 el demo de docs-method se abre y se monta sin errores de página', () => {
  assert.deepEqual(errores, []);
});

test('W-PG-02 el título de la primera sección es el tag', async () => {
  const titulo = await pagina.evaluate(() => document.querySelector('iswc-preview-component iswc-demo-section h2')?.textContent?.trim() ?? '');
  assert.equal(titulo, `<${TAG}>`);
});

test('W-PG-03 el demo trae un formulario de props editable', async () => {
  await pagina.waitForFunction(() => ((document.querySelector('iswc-preview-component iswc-playground') as (HTMLElement & { spec?: unknown[] }) | null)?.spec?.length ?? 0) > 0, null, { timeout: 20_000 });
  const controles = await pagina.evaluate(() => (document.querySelector('iswc-preview-component iswc-playground') as (HTMLElement & { spec?: unknown[] })).spec?.length ?? 0);
  assert.ok(controles > 0, `controles=${controles}`);
});

test('W-PG-04 el bloque SKILL enlaza el md real y lo abre en una pestaña nueva', async () => {
  const enlaces = await pagina.evaluate(() => Array.from(document.querySelector('iswc-cdn-snippet')?.shadowRoot?.querySelectorAll<HTMLAnchorElement>('.cdn__skill-link') ?? []).map((a) => ({ href: a.href, target: a.target })));
  const modulo = enlaces.find((a) => a.href.endsWith(MD));
  assert.ok(modulo, `enlaces=${JSON.stringify(enlaces)}`);
  assert.equal(modulo.target, '_blank');
});

test('W-PG-05 el ojito abre un modal con el md formateado y no se ve gris', async () => {
  const color = await pagina.evaluate(() => document.querySelector('iswc-cdn-snippet')?.shadowRoot?.querySelector('[data-ver-md]')?.getAttribute('color') ?? '');
  assert.ok(color !== '' && color !== 'neutral', `color="${color}"`);
  // El ojito puede pintarse antes de que su manejador esté conectado: se pulsa hasta que el diálogo abre.
  for (let intento = 0; intento < 20; intento++) {
    // Solo se pulsa si el diálogo sigue cerrado: un segundo clic sobre uno ya abierto lo cerraría.
    await pagina.evaluate(() => {
      const raiz = document.querySelector('iswc-cdn-snippet')?.shadowRoot;
      if ((raiz?.querySelector('[data-slot="md-dialog"]') as (HTMLElement & { open: boolean }) | null)?.open !== true) (raiz?.querySelector('[data-ver-md]') as HTMLElement).click();
    });
    const abierto = await pagina.waitForFunction(() => (document.querySelector('iswc-cdn-snippet')?.shadowRoot?.querySelector('[data-slot="md-dialog"]') as (HTMLElement & { open: boolean }) | null)?.open === true, null, { timeout: 2_000 }).then(() => true, () => false);
    if (abierto) break;
  }
  await pagina.waitForFunction(() => {
    const md = document.querySelector('iswc-cdn-snippet')?.shadowRoot?.querySelector('[data-slot="md"]') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const dialogo = document.querySelector('iswc-cdn-snippet')?.shadowRoot?.querySelector('[data-slot="md-dialog"]') as (HTMLElement & { open: boolean }) | null;
    const titulos = md ? (md.shadowRoot ?? md).querySelectorAll('h1, h2, h3').length : 0;
    return !!dialogo?.open && titulos > 0 && (md?.shadowRoot?.textContent ?? md?.textContent ?? '').length > 200;
  }, null, { timeout: 30_000 });
  const estado = await pagina.evaluate(() => {
    const raiz = document.querySelector('iswc-cdn-snippet')!.shadowRoot!;
    const md = raiz.querySelector('[data-slot="md"]') as HTMLElement & { shadowRoot: ShadowRoot | null };
    return { abierto: (raiz.querySelector('[data-slot="md-dialog"]') as HTMLElement & { open: boolean }).open, titulos: (md.shadowRoot ?? md).querySelectorAll('h1, h2, h3').length };
  });
  assert.ok(estado.abierto);
  assert.ok(estado.titulos > 0);
});

test.after(async () => {
  await navegador.close();
  await servidor.shutdown();
});
