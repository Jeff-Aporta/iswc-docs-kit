/**
 * color-standard.test.ts — guardián del contrato de color (C-COL).
 *
 * El contrato de color del kit (variantes y tokens) vive en el NÚCLEO: este plugin lo CONSUME
 * (parcial vendorizado al pin), no lo vuelve a escribir. Una segunda copia se desincroniza sola.
 *
 * C-COL1  El contrato tiene una sola fuente: el parcial vendorizado del núcleo (y no uno propio).
 * C-COL2  El parcial vendorizado va al MISMO SHA que el kit que carga el repo.
 * C-COL3  Todo componente que publica color lo publica con el mixin del núcleo y con su prefijo.
 * C-COL4  El mixin publica el contrato estándar: color, color-text, color-soft y las ocho familias.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { ROOT } from '../routes.ts';

const VENDOR = join(ROOT, 'src', 'vendor', 'is-webcomponents', 'styles', '_iswc-mixins.scss');
const RAICES = ['index.html', 'src', 'docs', 'view'];
const SALTAR = new Set(['node_modules', 'vendor', 'dist', '.git']);
const EXT = /\.(html|ts|js|mjs|json|css|scss|md)$/;

function archivos(): string[] {
  const salida: string[] = [];
  const camina = (p: string): void => {
    if (!existsSync(p)) return;
    for (const e of readdirSync(p, { withFileTypes: true })) {
      const q = join(p, e.name);
      if (e.isDirectory()) {
        if (SALTAR.has(e.name)) continue;
        camina(q);
        continue;
      }
      if (EXT.test(e.name)) salida.push(q);
    }
  };
  for (const r of RAICES) {
    const p = join(ROOT, r);
    if (!existsSync(p)) continue;
    if (EXT.test(r)) salida.push(p);
    else camina(p);
  }
  return salida;
}

const rel = (f: string): string => relative(ROOT, f).replace(/\\/g, '/');

test('C-COL1 — el contrato de color tiene una sola fuente: el núcleo', () => {
  assert.ok(existsSync(VENDOR), 'falta el parcial vendorizado del núcleo: src/vendor/is-webcomponents/styles/_iswc-mixins.scss');
  const propios = [join(ROOT, 'src', 'styles')].flatMap((dir) =>
    existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.scss')).map((n) => join(dir, n)) : []);
  const duplicados = propios.filter((f) => /@mixin\s+variantes/.test(readFileSync(f, 'utf8'))).map(rel);
  assert.deepEqual(duplicados, [], `el plugin vuelve a definir el mixin del núcleo: ${duplicados.join(', ')}`);
});

test('C-COL2 — el parcial vendorizado va al mismo SHA que el kit del repo', () => {
  const pines = new Set<string>();
  for (const f of archivos()) {
    for (const m of readFileSync(f, 'utf8').matchAll(/is-webcomponents@([0-9a-f]{40})/g)) pines.add(m[1]!);
  }
  assert.equal(pines.size, 1, `el repo pinea el kit con ${pines.size} SHA: ${[...pines].join(', ')}`);
  const pin = [...pines][0]!;
  const cabecera = readFileSync(VENDOR, 'utf8').split('\n')[0] ?? '';
  const sha = cabecera.match(/is-webcomponents@([0-9a-f]{40})/)?.[1];
  assert.equal(sha, pin, `el parcial vendorizado es de ${sha ?? '¿?'}; el pin del kit es ${pin}`);
});

test('C-COL3 — cada componente publica su color con el mixin del núcleo y su prefijo', () => {
  const dir = join(ROOT, 'src', 'js', 'components', 'docs');
  const hojas: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    for (const n of readdirSync(join(dir, e.name)).filter((f) => f.endsWith('.scss'))) hojas.push(join(dir, e.name, n));
  }
  const conColor = hojas.filter((n) => /variantes\(/.test(readFileSync(n, 'utf8')));
  assert.ok(conColor.length > 0, 'ningún componente publica variantes de color');
  for (const ruta of conColor) {
    const texto = readFileSync(ruta, 'utf8');
    const tag = basename(ruta, '.scss');
    const prefijo = tag.startsWith('iswc-') ? tag : `iswc-${tag}`;
    assert.ok(texto.includes('@use "iswc-mixins" as core;'), `${ruta}: no carga el mixin del núcleo`);
    assert.ok(texto.includes(`@include core.variantes('${prefijo}');`), `${ruta}: no publica el contrato de '${prefijo}'`);
  }
});

test('C-COL4 — el mixin publica el contrato estándar y las ocho familias', () => {
  const texto = readFileSync(VENDOR, 'utf8');
  assert.ok(/@mixin\s+variantes\s*\(/.test(texto), 'el parcial vendorizado no trae el mixin `variantes`');
  for (const sufijo of ['color', 'color-text', 'color-soft']) {
    assert.ok(texto.includes(`--#{\$prefijo}-${sufijo}`), `el mixin no publica --<prefijo>-${sufijo}`);
  }
  for (const familia of ['neutral', 'text', 'success', 'warning', 'danger', 'info', 'error']) {
    assert.ok(texto.includes(`&[color='${familia}']`), `falta la variante ${familia}`);
  }
});