/**
 * contraste-minidoc.test.ts — e2e en Chromium headless (Playwright, determinista) del visor de operaciones con el
 * panel «Probar» abierto.
 *
 *   W-MC-01  todo el texto visible contrasta 4.5:1 con el fondo que tiene debajo, en claro y oscuro, con y sin Panda
 *   W-MC-02  entre zonas hay UNA línea fina: la del divisor (1 px), y su agarre mide 12 px o más
 *   W-MC-03  arrastrar el divisor y moverlo con las flechas cambia el ancho del lateral
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';
import { MEDIR, contrast, type Lectura } from './contraste.ts';

const ROOT = join(import.meta.dirname!, '..', '..', '..');
const TYPES: Record<string, string> = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.html': 'text/html', '.svg': 'image/svg+xml' };
const server = Deno.serve({ port: 0, hostname: '127.0.0.1', onListen: () => {} }, (req) => {
  let { pathname } = new URL(req.url);
  if (pathname.endsWith('/')) pathname += 'index.html';
  try {
    return new Response(readFileSync(join(ROOT, decodeURIComponent(pathname))), { headers: { 'content-type': TYPES[extname(pathname)] ?? 'application/octet-stream' } });
  } catch {
    return new Response('no encontrado', { status: 404 });
  }
});
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
await page.goto(`http://127.0.0.1:${server.addr.port}/view/demo/minidoc/`, { waitUntil: 'load' });
await page.locator('docs-minidoc .op').nth(1).click({ timeout: 60_000 });
await page.locator('docs-minidoc-code iswc-code .tok-string, docs-minidoc-code iswc-code pre').first().waitFor({ timeout: 60_000 });

test('W-MC-01 todo el texto contrasta con el panel de prueba abierto', { timeout: 300_000 }, async () => {
  await page.locator('docs-minidoc-view .probar').click();
  await page.locator('docs-try .panel').waitFor({ timeout: 20_000 });
  const failures: string[] = [];
  for (const palette of ['delfin', 'olivino', 'citrino']) {
    for (const theme of ['light', 'dark']) {
      for (const panda of [false, true]) {
        await page.evaluate(({ palette, theme, panda }) => {
          const root = document.documentElement;
          Object.assign(root.dataset, { palette, theme });
          root.toggleAttribute('data-panda', panda);
        }, { palette, theme, panda });
        await page.waitForTimeout(700);
        const texts = await page.evaluate(MEDIR) as Lectura[];
        assert.ok(texts.some((t) => t.etiqueta.includes('preview-url')), 'el panel de prueba está a la vista');
        for (const t of texts) {
          const ratio = contrast(t.color, t.fondo);
          if (ratio < 4.5) failures.push(`${palette} ${theme}${panda ? ' panda' : ''}: ${t.etiqueta} «${t.texto.slice(0, 30)}» ${ratio.toFixed(2)}`);
        }
      }
    }
  }
  await page.keyboard.press('Escape');
  assert.deepEqual([...new Set(failures)], []);
});

test('W-MC-02 entre zonas hay una sola línea fina y el agarre es cómodo', async () => {
  const seen = await page.evaluate(() => {
    const layout = document.querySelector('docs-minidoc')!.shadowRoot!.querySelector('docs-layout')!.shadowRoot!;
    const divider = layout.querySelector('.split-externo')!.shadowRoot!.querySelector('.divider')!;
    const side = getComputedStyle(layout.querySelector('.hueco-inicio')!);
    const end = getComputedStyle(layout.querySelector('.hueco-fin')!);
    return {
      line: getComputedStyle(divider, '::after').inlineSize,
      grip: divider.getBoundingClientRect().width - 2 * parseFloat(getComputedStyle(divider, '::before').left),
      borders: [side.borderInlineEndWidth, end.borderInlineStartWidth],
    };
  });
  assert.equal(seen.line, '1px');
  assert.deepEqual(seen.borders, ['0px', '0px'], 'los laterales no pintan otra línea');
  assert.ok(seen.grip >= 12, `agarre de ${seen.grip}px`);
});

test('W-MC-03 el divisor se arrastra y se mueve con el teclado', async () => {
  const width = (): Promise<number> => page.evaluate(() => document.querySelector('docs-minidoc')!.shadowRoot!.querySelector('docs-layout')!.shadowRoot!.querySelector('.hueco-inicio')!.getBoundingClientRect().width);
  const divider = page.locator('docs-layout .split-externo .divider').first();
  const box = (await divider.boundingBox())!;
  const before = await width();
  await page.mouse.move(box.x + box.width / 2, 400);
  await page.mouse.down();
  await page.mouse.move(box.x + 80, 400, { steps: 5 });
  await page.mouse.up();
  const dragged = await width();
  assert.ok(dragged > before + 40, `arrastrar: de ${before} a ${dragged}`);
  await divider.focus();
  await page.keyboard.press('ArrowLeft');
  assert.ok(await width() < dragged, 'la flecha izquierda lo encoge');
});

test.after(async () => {
  await browser.close();
  await server.shutdown();
});
