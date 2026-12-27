/**
 * views-and-demo.test.ts — el guardián de la estructura (regla del autor, 11-dic-2026):
 * `view/` contiene SOLO vistas y el playground de TODO (componentes y vistas) vive en
 * `view/demo/`, dentro de `view/`.
 *
 *   W-VD-01  toda carpeta de `view/` tiene su `index.html`
 *   W-VD-02  en `view/` no se define ningún componente (ni `.ts`/`.scss`); el único código
 *             es el motor del playground (`view/demo/playground.js`) y lo propio de cada página
 *   W-VD-03  `view/demo/` existe, con `index.html` y `manifest.json`
 *   W-VD-04  el catálogo de `view/demo/` lista TODOS los tags registrados (APP_TAGS + VIEW_TAGS)
 *   W-VD-05  el playground presenta las vistas (una entrada por vista, con su página aislada)
 *   W-VD-06  cada tag registrado tiene su módulo y su ficha en `src/js/components/docs/<dominio>/`
 *   W-VD-07  el build no publica nada en `dist/cdn/view/`
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { APP_TAGS, ROUTES, VIEW_TAGS } from '../../../src/js/kit-tags.ts';
import { fuente } from '../routes.ts';
import { readPage } from '../read-page.ts';

const ROOT = new URL('../../..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

/** Las carpetas de `view/`: cada una es una vista (o el playground). */
const vistas = (): string[] => {
  const dir = join(ROOT, 'view');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
};

/** Ficheros (recursivo) que cuelgan de un directorio. */
const ficheros = (dir: string): string[] => {
  const salida: string[] = [];
  const caminar = (d: string): void => {
    if (!existsSync(d)) return;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) caminar(p);
      else salida.push(p);
    }
  };
  caminar(dir);
  return salida;
};

const leer = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');

/** El playground: `view/demo/`. */
const PLAYGROUND = join('view', 'demo');

test('W-VD-01 toda carpeta de view/ tiene su index.html', () => {
  const lista = vistas();
  assert.ok(lista.length > 0, 'view/ no tiene ninguna vista');
  for (const vista of lista) {
    assert.ok(
      existsSync(join(ROOT, 'view', vista, 'index.html')),
      `view/${vista}/ no tiene index.html: una carpeta de view/ es una vista y se abre por su página`,
    );
  }
});

test('W-VD-02 en view/ no hay componentes (ni .ts/.scss ni components/)', () => {
  for (const vista of vistas()) {
    assert.ok(!existsSync(join(ROOT, 'view', vista, 'components')), `view/${vista}/components/ existe: los componentes viven en src/js/`);
    assert.ok(!existsSync(join(ROOT, 'view', vista, 'utils')), `view/${vista}/utils/ existe: la lógica sin DOM vive en src/js/`);
    for (const f of ficheros(join(ROOT, 'view', vista))) {
      const rel = relative(ROOT, f).replace(/\\/g, '/');
      assert.ok(!/\.(ts|scss)$/.test(f), `${rel}: en view/ solo hay vistas (páginas), ningún componente`);
      // El único código permitido en view/: el motor del playground y lo propio de cada página (su marcado y su arranque).
      if (/\.(js|mjs)$/.test(f)) {
        const own = /\/index(-\d+)?(\.vista)?\.js$/.test(rel);
        assert.ok(own || rel === 'view/demo/playground.js', `${rel}: en view/ solo va el motor del playground y lo propio de cada página (index.js, index.vista.js)`);
        assert.doesNotMatch(readFileSync(f, 'utf8'), /customElements\.define|extends \w*(HTMLElement|Iswc)/, `${rel}: un guion de página no define componentes`);
      }
    }
  }
});

test('W-VD-03 view/demo/ existe con index.html y manifest.json', () => {
  assert.ok(existsSync(join(ROOT, PLAYGROUND)), 'no existe view/demo/');
  assert.ok(existsSync(join(ROOT, PLAYGROUND, 'index.html')), 'no existe view/demo/index.html');
  assert.ok(existsSync(join(ROOT, PLAYGROUND, 'manifest.json')), 'no existe view/demo/manifest.json');
});

test('W-VD-04 el catálogo de view/demo/ lista todos los tags registrados', () => {
  const catalogo = JSON.parse(leer(`${PLAYGROUND}/manifest.json`)) as { tag: string; file: string }[];
  assert.ok(Array.isArray(catalogo), 'view/demo/manifest.json debe ser un catálogo (array) de fichas');
  const enCatalogo = new Set(catalogo.map((e) => e.tag));
  for (const tag of [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()]) {
    assert.ok(enCatalogo.has(tag), `falta ${tag} en view/demo/manifest.json`);
  }
  // La ficha de cada entrada existe y es `iswc-preview/v1`.
  for (const entrada of catalogo) {
    // El `file` del catálogo lleva `?v=<hash>` (la convención de «origen mutable»).
    const ficha = JSON.parse(readFileSync(resolve(ROOT, PLAYGROUND, entrada.file.split('?')[0]!), 'utf8')) as { $schema?: string; tag?: string };
    assert.equal(ficha.$schema, 'iswc-preview/v1', `${entrada.file} no es una ficha iswc-preview/v1`);
    assert.equal(ficha.tag, entrada.tag, `${entrada.file} no declara el tag ${entrada.tag}`);
  }
});

test('W-VD-05 el playground presenta las vistas (con su página aislada)', () => {
  const playground = readPage(join(ROOT, PLAYGROUND, 'index.html'));
  for (const vista of Object.keys(VIEW_TAGS)) {
    assert.ok(
      existsSync(join(ROOT, PLAYGROUND, vista, 'index.html')),
      `view/demo/${vista}/index.html no existe: la vista necesita su página en el playground`,
    );
    assert.ok(
      playground.includes(`${vista}/index.html`),
      `el playground no presenta la vista ${vista}`,
    );
  }
  // El motor del playground también las presenta: se arma desde el registro.
  assert.ok(leer(`${PLAYGROUND}/playground.js`).includes('VIEW_TAGS'), 'el playground no lee VIEW_TAGS: las vistas no se presentarían');
});

test('W-VD-06 cada tag registrado tiene su módulo y su ficha donde vive', () => {
  for (const tag of [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()]) {
    const ruta = ROUTES[tag];
    assert.ok(ruta, `${tag} no tiene ruta publicada`);
    assert.ok(
      ruta.startsWith('js/components/docs/'),
      `la ruta de ${tag} no apunta a src/js/components/docs/: ${ruta}`,
    );
    // El módulo y la ficha viven en la carpeta de dominio del componente.
    assert.ok(existsSync(fuente(tag, 'ts')), `falta el módulo ${tag}.ts`);
    assert.ok(existsSync(fuente(tag, 'json')), `falta la ficha ${tag}.json`);
  }
});

test('W-VD-07 el build no publica nada en dist/cdn/view/', () => {
  const publicado = join(ROOT, 'dist', 'cdn', 'view');
  if (!existsSync(publicado)) return;
  assert.equal(
    ficheros(publicado).length,
    0,
    'dist/cdn/view/ no debe existir: todo lo publicado vive bajo dist/cdn/js/',
  );
});
