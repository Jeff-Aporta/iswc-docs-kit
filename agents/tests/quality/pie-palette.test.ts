/**
 * pie-palette.test.ts — el pie con la paleta y el modo en TODAS las páginas del visor.
 *
 *   W-PIE-01 el pie es el MISMO markup en todas las páginas de `view/` (vistas y playground)
 *   W-PIE-02 el pie trae los dos controles del kit (paleta y modo), no copias propias
 *   W-PIE-03 el pie se pinta con tokens `--iswc-*` y medidas en `em`
 *   W-PIE-04 los tags del kit que el pie necesita están declarados en `DOCS_KIT_TAGS`
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS_KIT_TAGS } from '../../../src/js/kit-tags.ts';
import { readPage } from '../read-page.ts';

const ROOT = new URL('../../..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1').replace(/\/$/, '');

/** Todas las páginas de `view/` (cualquier subcarpeta, vistas y playground). */
const paginas = (): string[] => {
  const salida: string[] = [];
  const caminar = (dir: string): void => {
    if (!existsSync(dir)) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) caminar(p);
      else if (e.name.endsWith('.html')) salida.push(p.slice(ROOT.length + 1).replace(/\\/g, '/'));
    }
  };
  caminar(join(ROOT, 'view'));
  return salida.sort();
};

const leer = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');
/** La página con su marcado (`index.vista.js`). */
const leerPagina = (rel: string): string => readPage(join(ROOT, rel));

test('W-PIE-01 el pie es el mismo markup en todas las páginas', () => {
  const lista = paginas();
  assert.ok(lista.length > 0, 'no hay páginas en view/');
  const piezas = lista.map((p) => {
    const m = leerPagina(p).match(/<footer[\s\S]*?<\/footer>/);
    assert.ok(m, `${p} no tiene <footer>`);
    return m[0].replace(/\n\s*/g, '\n'); // el sangrado no es marcado
  });
  const unico = [...new Set(piezas)];
  assert.equal(unico.length, 1, `el pie no es el mismo en todas las páginas: ${unico.join(' || ')}`);
});

test('W-PIE-02 el pie trae los controles del kit (paleta y modo)', () => {
  for (const p of paginas()) {
    const pie = leerPagina(p).match(/<footer[\s\S]*?<\/footer>/)![0];
    assert.match(pie, /<iswc-palette-selector>/, `${p}: el pie no trae el selector de paleta`);
    assert.match(pie, /<iswc-theme-toggle>/, `${p}: el pie no trae el interruptor de modo`);
    assert.doesNotMatch(pie, /<select|<button/, `${p}: el pie no debe rehacer los controles`);
  }
});

test('W-PIE-03 el pie se pinta con tokens del kit y medidas en em', () => {
  const scss = leer('src/styles/app.scss');
  const bloque = scss.match(/\.docs-pie\s*\{[\s\S]*?\n\}/);
  assert.ok(bloque, 'src/styles/app.scss no tiene el bloque .docs-pie');
  const css = bloque[0];
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i, 'el pie no puede llevar colores literales: solo tokens --iswc-*');
  assert.doesNotMatch(css, /\brgba?\(|\bhsl\(/, 'el pie no puede llevar colores literales: solo tokens --iswc-*');
  assert.doesNotMatch(css, /\d+px\b/, 'el pie no puede llevar medidas en px: solo em');
});

test('W-PIE-04 los tags del kit del pie están declarados', () => {
  assert.ok(DOCS_KIT_TAGS.includes('iswc-palette-selector'), 'falta iswc-palette-selector en DOCS_KIT_TAGS');
  assert.ok(DOCS_KIT_TAGS.includes('iswc-theme-toggle'), 'falta iswc-theme-toggle en DOCS_KIT_TAGS');
});
