/**
 * previews.test.ts — e2e en Chromium headless (Playwright, determinista) de las previews de `docs/previews/`.
 *
 *   W-PV-01  toda preview se abre sin errores de página ni recursos que falten, y monta al menos una sección
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { extname, join, sep } from 'node:path';
import { chromium } from 'playwright';

const ROOT = join(import.meta.dirname!, '..', '..', '..');
const TYPES: Record<string, string> = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.html': 'text/html', '.svg': 'image/svg+xml' };
const PAGES = globSync('docs/previews/**/*.html', { cwd: ROOT }).map((f) => f.split(sep).join('/')).sort();
/** El documento que pide el visor cuando no hay servidor detrás: `docs-minidoc` y `docs-viewer` enseñan justo ese estado de error. */
const NO_SERVER = 'api/docs?v=json';

test('W-PV-01 toda preview se abre sin errores y pinta sus casos', { timeout: 600_000 }, async () => {
  assert.ok(PAGES.length > 0, 'hay previews');
  const server = Deno.serve({ port: 0, hostname: '127.0.0.1', onListen: () => {} }, (req) => {
    const { pathname } = new URL(req.url);
    try {
      return new Response(readFileSync(join(ROOT, decodeURIComponent(pathname))), { headers: { 'content-type': TYPES[extname(pathname)] ?? 'application/octet-stream' } });
    } catch {
      return new Response('no encontrado', { status: 404 });
    }
  });
  const base = `http://127.0.0.1:${server.addr.port}/`;
  const browser = await chromium.launch({ headless: true });
  const failures: string[] = [];
  try {
    for (const path of PAGES) {
      const page = await browser.newPage();
      page.on('pageerror', (e) => failures.push(`${path}: ${e.message}`));
      page.on('response', (r) => {
        if (r.status() >= 400 && r.url().startsWith(base) && r.url() !== base + NO_SERVER) failures.push(`${path}: ${r.status()} ${r.url().slice(base.length)}`);
      });
      await page.goto(base + path, { waitUntil: 'load' });
      // `docs-app` es la página entera: no va dentro de una ficha.
      await page.locator('.preview .section, body > docs-app').first().waitFor({ state: 'attached', timeout: 20_000 }).catch(() => failures.push(`${path}: no pinta ningún caso`));
      await page.close();
    }
  } finally {
    await browser.close();
    await server.shutdown();
  }
  assert.deepEqual(failures, []);
});
